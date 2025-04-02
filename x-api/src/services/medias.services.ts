import { Request } from 'express'
import { handelUploadImage, handleUploadVideo } from '~/utils/file'
import sharp from 'sharp'
import { UPLOAD_IMAGES_DIR, UPLOAD_VIDEOS_DIR } from '~/constants/dir'
import path from 'path'
import { getExtensionFromFileName, getNameFromFileName } from '~/utils/common'
import fs from 'fs'
import { MediaType } from '~/constants/enums'

class MediaService {
  async uploadImage(req: Request) {
    const files = await handelUploadImage(req)
    const result = Promise.all(
      files.map(async (file) => {
        const newName = getNameFromFileName(file.newFilename) + '.jpg'
        const newPath = path.resolve(UPLOAD_IMAGES_DIR, newName)
        await sharp(file.filepath).jpeg().toFile(newPath)
        fs.unlinkSync(file.filepath)
        return {
          url: `http://localhost:${process.env.PORT}/static/image/${newName}`,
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
