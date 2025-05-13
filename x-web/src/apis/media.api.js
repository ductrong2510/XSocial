import http from '@/utils/http'

export const URL_UPLOAD_IMAGE = 'medias/upload-image'

const mediaApi = {
  uploadImage(body) {
    return http.post(URL_UPLOAD_IMAGE, body, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  }
}

export default mediaApi
