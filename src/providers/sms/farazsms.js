/* @flow */
import fetch from '../../util/request'
// Types
import type { SmsRequestType } from '../../models/notification-request'

export default class SmsFarazsmsProvider {
  id: string = 'sms-farazsms-provider'
  apiKey: string

  constructor ({ apiKey }: Object) {
    this.apiKey = apiKey
  }

  /*
   * Note: 'type', 'nature', 'ttl', 'messageClass' are not supported.
   */
  async send (request: SmsRequestType): Promise<string> {
    const { from, text, to } = request.customize ? (await request.customize(this.id, request)) : request
    const response = await fetch('https://api.farazsms.com/ws/v1/sms/simple', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'Api-Key': this.apiKey,
        'User-Agent': 'notifme-sdk/v1 (+https://github.com/notifme/notifme-sdk)'
      },
      body: JSON.stringify({
        line_number: from,
        text,
        recipients: [to],
        number_format: 'english'
      })
    })

    if (response.ok) {
      const responseBody = await response.json()
      return String(responseBody.data.message_outbox_ids[0])
    } else {
      throw new Error(await response.text())
    }
  }
}
