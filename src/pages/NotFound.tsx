import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'

export default function NotFound() {
  return (
    <Card className="mx-auto max-w-xl p-8 text-center">
      <span className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F5F9] text-ink-muted">
        <Compass size={20} />
      </span>
      <p className="text-2xs font-semibold uppercase tracking-[0.08em] text-ink-faint">Error 404</p>
      <h1 className="mt-1 text-xl font-semibold text-ink">This route does not exist</h1>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-ink-muted">
        The address you opened is not part of the citizen portal. Return to the home page to
        report a problem, browse public issues or track a report.
      </p>
      <div className="mt-5 flex justify-center">
        <Link to="/">
          <Button variant="primary">Go to Citizen Portal</Button>
        </Link>
      </div>
    </Card>
  )
}
