import type { NextFunction, Request, RequestHandler, Response } from 'express'

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message) }
}
export const badRequest = (m: string) => new HttpError(400, m)
export const notFound = (m = 'Data tidak ditemukan.') => new HttpError(404, m)
export const conflict = (m: string) => new HttpError(409, m)
export const forbidden = (m = 'Anda tidak berhak mengakses data ini.') => new HttpError(403, m)

/** Express 4 tidak menangkap error async sendiri. */
export const handler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => { fn(req, res, next).catch(next) }

export function idParam(req: Request, name = 'id') {
  const n = Number(req.params[name])
  if (!Number.isInteger(n) || n <= 0) throw badRequest('ID tidak valid.')
  return n
}
