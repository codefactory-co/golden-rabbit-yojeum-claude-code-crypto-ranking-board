import { render, screen } from '@testing-library/react'
import Page from './page'

describe('Page', () => {
  it('renders the crypto ranking board', () => {
    render(<Page />)
    expect(screen.getByText('암호화폐 순위')).toBeInTheDocument()
  })
})
