import { NextFunction, Request, Response } from 'express'
import mediaService from '~/services/medias.services'

export const uploadImageController = async (req: Request, res: Response, next: NextFunction) => {
  const result = await mediaService.uploadImage(req)
  res.json({
    message: 'Upload image success',
    result
  })
}

export const uploadVideoController = async (req: Request, res: Response, next: NextFunction) => {
  const result = await mediaService.uploadVideo(req)
  res.json({
    message: 'Upload video success',
    result
  })
}
