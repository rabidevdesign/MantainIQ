export interface ITokenPayload {
  sub: string
  role: string
  email: string
}

export interface RefreshTokenPayload {
  sub: string
  tokenId: string
}
