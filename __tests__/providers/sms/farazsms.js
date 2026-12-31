/* @flow */
/* global jest, test, expect */
import NotifmeSdk from '../../../src'
import mockHttp, { mockResponse } from '../mockHttp'

jest.mock('../../../src/util/logger', () => ({
  warn: jest.fn()
}))

const sdk = new NotifmeSdk({
  channels: {
    sms: {
      providers: [{
        type: 'farazsms',
        apiKey: 'test-api-key'
      }]
    }
  }
})

const request = {
  sms: {
    from: '+983000505',
    to: '+989120000001',
    text: 'Hello from Faraz SMS!'
  }
}

const apiResponse = {
  meta: {
    status: true,
    message: 'OK'
  },
  data: {
    message_outbox_ids: [987654321]
  }
}

test('farazsms success with minimal parameters.', async () => {
  mockResponse(200, JSON.stringify(apiResponse))
  const result = await sdk.send(request)
  expect(mockHttp).lastCalledWith(expect.objectContaining({
    hostname: 'api.farazsms.com',
    method: 'POST',
    path: '/ws/v1/sms/simple',
    protocol: 'https:',
    href: 'https://api.farazsms.com/ws/v1/sms/simple',
    headers: expect.objectContaining({
      Accept: ['application/json'],
      'Content-Type': ['application/json'],
      'Api-Key': ['test-api-key'],
      'User-Agent': ['notifme-sdk/v1 (+https://github.com/notifme/notifme-sdk)']
    })
  }))
  expect(mockHttp.body).toEqual(
    '{"line_number":"+983000505","text":"Hello from Faraz SMS!","recipients":["+989120000001"],"number_format":"english"}'
  )
  expect(result).toEqual({
    status: 'success',
    channels: {
      sms: { id: '987654321', providerId: 'sms-farazsms-provider' }
    }
  })
})

test('farazsms should customize requests.', async () => {
  mockResponse(200, JSON.stringify(apiResponse))
  await sdk.send({
    sms: {
      ...request.sms,
      customize: async (provider, request) => ({
        ...request,
        text: 'a totally new message'
      })
    }
  })
  expect(mockHttp.body).toEqual(
    '{"line_number":"+983000505","text":"a totally new message","recipients":["+989120000001"],"number_format":"english"}'
  )
})

test('farazsms error.', async () => {
  mockResponse(401, 'Unauthorized')
  const result = await sdk.send(request)
  expect(result).toEqual({
    status: 'error',
    errors: {
      sms: 'Unauthorized'
    },
    channels: {
      sms: { id: undefined, providerId: 'sms-farazsms-provider' }
    }
  })
})
