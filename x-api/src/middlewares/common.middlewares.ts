import { NextFunction, Request, Response } from 'express'
import { pick } from 'lodash'

type FilterArray<T> = Array<keyof T>

export const filterMiddleware =
  <T>(filterArray: FilterArray<T>) =>
  (req: Request, res: Response, next: NextFunction) => {
    req.body = pick(req.body, filterArray)
    next()
  }
