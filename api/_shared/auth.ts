import type { NextApiRequest, NextApiResponse } from 'next'
import jwt from 'jsonwebtoken'

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET ausente ou curta demais: configure a variável de ambiente (mín. 16 caracteres)')
  }
  return secret
}

export function authMiddleware(req: NextApiRequest, res: NextApiResponse) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Token não fornecido' })
    return null
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as { userId: string }
    return decoded.userId
  } catch {
    res.status(401).json({ message: 'Token inválido' })
    return null
  }
}

export { getJwtSecret }