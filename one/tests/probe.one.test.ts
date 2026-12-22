import { expect, open, test } from 'one/test'
test('the ReScript counter increments and reset control is accessible', async () => {
  const app = await open('/')
  await app.getByRole('button', { name: 'Spring 0' }).tap()
  await expect(app.getByRole('button', { name: 'Spring 1' })).toExist()
  await app.getByRole('button', { name: 'Reset' }).tap()
  await expect(app.getByRole('button', { name: 'Reset' })).toExist()
})
