declare global {
  namespace Express {
    interface Request {
      auth?: { id: number; role: 'ADMIN' | 'CUSTOMER' }
    }
  }
}
export {}
