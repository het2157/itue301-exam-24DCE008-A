import NodeCache from 'node-cache'

export const hubCache = new NodeCache({ stdTTL: 60 })
export const hubKey = 'hubs:all'
