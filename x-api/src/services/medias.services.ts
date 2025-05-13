import { Request } from 'express'
import { handelUploadImage, handleUploadVideo } from '~/utils/file'
import sharp from 'sharp'
import { UPLOAD_IMAGES_DIR, UPLOAD_VIDEOS_DIR } from '~/constants/dir'
import path from 'path'
import { getExtensionFromFileName, getNameFromFileName } from '~/utils/common'
import fs from 'fs'
import fsPromise from 'fs/promises'
import { MediaType } from '~/constants/enums'
import { uploadFileToS3 } from '~/utils/s3'
import mime from 'mime-types'

class MediaService {
  async uploadImage(req: Request) {
    const files = await handelUploadImage(req)
    const result = Promise.all(
      files.map(async (file) => {
        const newName = getNameFromFileName(file.newFilename) + '.jpg'
        const newPath = path.resolve(UPLOAD_IMAGES_DIR, newName)
        await sharp(file.filepath).jpeg().toFile(newPath)
        console.log(newPath)
        const s3Result = await uploadFileToS3({
          filename: newName,
          filepath: newPath,
          contentType: mime.lookup(newPath) as string
        })
        await Promise.all([fsPromise.unlink(file.filepath), fsPromise.unlink(newPath)])
        return {
          url: s3Result.Location,
          type: MediaType.Image
        }
      })
    )
    return result
  }

  async uploadVideo(req: Request) {
    const files = await handleUploadVideo(req)
    const video = files[0]
    const ext = '.' + getExtensionFromFileName(video.originalFilename as string)
    fs.renameSync(
      path.resolve(UPLOAD_VIDEOS_DIR, video.newFilename),
      path.resolve(UPLOAD_VIDEOS_DIR, video.newFilename + ext)
    )
    return {
      url: `http://localhost:${process.env.PORT}/static/video/${video.newFilename + ext}`,
      type: MediaType.Video
    }
  }
}

const mediaService = new MediaService()
export default mediaService
