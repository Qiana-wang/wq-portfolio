import { lstat, readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import sharp from 'sharp'

/**
 * 站点图片原地压缩（有损，不缩放、不裁剪、不改名）。
 * pnpm compress-image                      # 默认质量 82，建议先提交或备份原图
 * pnpm compress-image --dry-run            # 仅预览，不写文件
 * pnpm compress-image --quality=90         # 质量 1-100，100 也不代表无损
 * pnpm compress-image --dir=assets/img     # 指定待压缩目录（相对项目根目录）
 * 仅处理目录中的 PNG / JPEG / WebP；重复有损编码可能累积画质损失。
 */
const ROOT_DIR = fileURLToPath(new URL('../', import.meta.url))
const DEFAULT_ASSETS_DIR = path.join(ROOT_DIR, 'assets')
const FORMATS = new Map([
  ['.png', 'png'],
  ['.jpg', 'jpeg'],
  ['.jpeg', 'jpeg'],
  ['.webp', 'webp'],
])

const kb = bytes => `${(bytes / 1024).toFixed(1)} KB`

export async function compressImages(
  assetsDir = DEFAULT_ASSETS_DIR,
  { quality = 82, dryRun = false } = {},
) {
  if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
    throw new Error('quality 必须是 1-100 的整数')
  }
  // 不沿软链越过图片目录边界。
  if (!(await lstat(assetsDir)).isDirectory()) {
    throw new Error(`图片路径必须是普通目录：${assetsDir}`)
  }
  const result = { total: 0, compressed: 0, skipped: 0, beforeBytes: 0, afterBytes: 0 }
  console.log(`${dryRun ? '预览（不写入）' : '原地压缩'}：${assetsDir}，质量 ${quality}`)
  if (!dryRun) console.log('注意：有损压缩会覆盖源图片，请确保已提交或备份。')

  async function walk(dir) {
    const entries = await readdir(dir, { withFileTypes: true })
    entries.sort((a, b) => a.name.localeCompare(b.name))
    for (const entry of entries) {
      const file = path.join(dir, entry.name)
      if (entry.name.startsWith('.')) continue
      if (entry.isDirectory()) {
        await walk(file)
        continue
      }
      const format = FORMATS.get(path.extname(entry.name).toLowerCase())
      if (!entry.isFile() || !format) continue
      const name = path.relative(assetsDir, file)
      try {
        const input = await readFile(file)
        const image = sharp(input)
        const metadata = await image.metadata()
        if (metadata.format !== format) {
          throw new Error('图片实际格式与扩展名不一致，请先修正源文件')
        }
        result.total++
        result.beforeBytes += input.length
        result.afterBytes += input.length
        // 不把动画静默压成首帧，也不把高位深素材降为 8 位。
        if ((metadata.pages ?? 1) > 1 || metadata.depth !== 'uchar') {
          result.skipped++
          console.log(`跳过 ${name}：多帧或非 8 位图片`)
          continue
        }
        // 保留色彩配置与 EXIF 方向，不旋转像素。
        image.keepMetadata()
        if (format === 'png') {
          image.png({ compressionLevel: 9, quality, palette: true, effort: 10 })
        } else if (format === 'jpeg') {
          image.jpeg({ quality, mozjpeg: true })
        } else {
          image.webp({ quality, alphaQuality: 100, effort: 6 })
        }
        // 编码完成后再写入，编码失败时不会破坏原图；体积不减则保留原文件。
        const output = await image.toBuffer()
        if (output.length >= input.length) {
          result.skipped++
          console.log(`跳过 ${name}：无体积收益（${kb(input.length)}）`)
          continue
        }
        if (!dryRun) await writeFile(file, output)
        result.compressed++
        result.afterBytes -= input.length - output.length
        console.log(
          `${dryRun ? '预计' : '已压缩'} ${name}：${kb(input.length)} → ${kb(output.length)}`,
        )
      } catch (error) {
        throw new Error(`压缩失败 ${name}：${error.message}`, { cause: error })
      }
    }
  }

  await walk(assetsDir)
  const savedBytes = result.beforeBytes - result.afterBytes
  const percent = result.beforeBytes ? (savedBytes / result.beforeBytes) * 100 : 0
  console.log(
    `\n${dryRun ? '预览完成' : '压缩完成'}：共 ${result.total} 张，可压缩 ${result.compressed} 张，跳过 ${result.skipped} 张\n` +
      `${kb(result.beforeBytes)} → ${kb(result.afterBytes)}，${dryRun ? '预计' : '已'}节省 ${kb(savedBytes)}（${percent.toFixed(1)}%）`,
  )
  return result
}

async function main() {
  const { values } = parseArgs({
    options: {
      dir: { type: 'string', default: 'assets' },
      quality: { type: 'string', default: '82' },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  })
  if (values.help) {
    console.log(
      '用法：pnpm compress-image [--dir=assets] [--quality=82] [--dry-run]\n原地有损压缩指定目录的 PNG/JPEG/WebP，请先备份；不改变尺寸和文件名。',
    )
    return
  }
  await compressImages(path.resolve(ROOT_DIR, values.dir), {
    quality: Number(values.quality),
    dryRun: values['dry-run'],
  })
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(`[错误] ${error.message}`)
    process.exitCode = 1
  })
}
