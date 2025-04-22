import { checkSchema } from 'express-validator'
import { MediaQueryType, PeopleFollow } from '~/constants/enums'
import { validate } from '~/utils/validate'

export const searchValidator = validate(
  checkSchema(
    {
      content: {
        custom: {
          options: (value) => {
            if (!value) {
              throw new Error('Content must be a non-empty string!')
            }
            return true
          }
        }
      },
      media_type: {
        optional: true,
        custom: {
          options: (value) => {
            if (!Object.values(MediaQueryType).includes(value)) {
              throw new Error('media_type must be "image" or "video"')
            }
            return true
          }
        }
      },
      people_follow: {
        optional: true,
        custom: {
          options: (value) => {
            if (!Object.values(PeopleFollow).includes(value)) {
              throw new Error('media_type must be "0" or "1"')
            }
            return true
          }
        }
      }
    },
    ['query']
  )
)
