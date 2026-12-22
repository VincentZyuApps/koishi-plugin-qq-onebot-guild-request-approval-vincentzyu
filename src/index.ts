import { Context, Schema } from 'koishi'

export const name = 'guild-request-approval-vincentzyu'

export interface Config {}

export const Config: Schema<Config> = Schema.object({})

export function apply(ctx: Context, config: Config) {
  // write your plugin here
}
