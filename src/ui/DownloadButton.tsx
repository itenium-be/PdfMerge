import { DownloadGlyph } from './glyphs'

type Props = {
  onClick: () => void
  disabled: boolean
}

export const DownloadButton = ({ onClick, disabled }: Props) => (
  <button className="btn btn-accent btn-sm" onClick={onClick} disabled={disabled}>
    <DownloadGlyph /> Download PDF
  </button>
)
