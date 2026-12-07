import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  IndianRupee,
  MapPin,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { deleteListing, fetchListings } from './dashboard/services/api.js'

function AdminDashboard({ email, onLogout }) {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [deletingId, setDeletingId] = useState('')

  const loadReportedListings = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await fetchListings({ reportedOnly: 'true' })
      setListings(result.listings || [])
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not load reported listings.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchListings({ reportedOnly: 'true' })
      .then((result) => {
        if (active) setListings(result.listings || [])
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Could not load reported listings.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const reportCount = useMemo(
    () => listings.reduce((total, listing) => total + (listing.reports?.length || 0), 0),
    [listings],
  )

  async function handleDelete(listing) {
    const confirmed = window.confirm(
      `Delete "${listing.title}"? This will permanently remove the listing and its reports.`,
    )
    if (!confirmed) return

    setDeletingId(listing._id)
    setError('')
    setNotice('')
    try {
      await deleteListing(listing._id, { requesterRole: 'admin' })
      setListings((current) => current.filter((item) => item._id !== listing._id))
      setNotice('Listing deleted successfully.')
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not delete the listing.',
      )
    } finally {
      setDeletingId('')
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8f6]">
      <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white">
        <nav
          aria-label="Admin navigation"
          className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 md:px-10"
        >
          <a
            className="shrink-0 text-2xl font-bold tracking-tight text-gray-900 no-underline"
            href="#"
            onClick={(event) => event.preventDefault()}
          >
            Swap<span className="text-green-600">Stay.</span>
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-gray-600 sm:inline">
              Admin · {email}
            </span>
            <button
              className="rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
              onClick={onLogout}
              type="button"
            >
              Log out
            </button>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 md:px-10 md:py-12">
        <section className="mb-8 flex flex-col justify-between gap-5 rounded-3xl bg-[#eaf3ec] p-6 md:flex-row md:items-center md:p-9">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-green-800">
              SwapStay moderation
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
              Reported listings
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
              Review student reports and remove listings that should no longer
              appear on SwapStay.
            </p>
          </div>
          <button
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border border-green-800/20 bg-white px-4 py-2.5 text-sm font-semibold text-green-900 transition hover:bg-green-50 md:self-center"
            onClick={loadReportedListings}
            type="button"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </section>

        <section aria-label="Report totals" className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Listings needing review</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{listings.length}</p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-gray-500">Total student reports</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{reportCount}</p>
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800" role="status">
            {notice}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center text-gray-600">
            Loading reported listings…
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <AlertTriangle className="mx-auto text-gray-400" size={34} />
            <h2 className="mt-4 text-lg font-semibold text-gray-900">
              No reported listings
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Listings reported by students will appear here for review.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {listings.map((listing) => {
              const reports = listing.reports || []
              return (
                <article
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                  key={listing._id}
                >
                  <div className="grid md:grid-cols-[240px_minmax(0,1fr)]">
                    <img
                      alt={listing.title}
                      className="h-52 w-full bg-gray-100 object-cover md:h-full"
                      src={listing.image}
                    />
                    <div className="min-w-0 p-5 md:p-6">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row">
                        <div className="min-w-0">
                          <div className="mb-2 flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                              {listing.type}
                            </span>
                            <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                              {reports.length} {reports.length === 1 ? 'report' : 'reports'}
                            </span>
                          </div>
                          <h2 className="text-xl font-bold text-gray-900">{listing.title}</h2>
                          <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                            <MapPin className="shrink-0 text-green-700" size={15} />
                            {listing.location}
                          </p>
                          <p className="mt-2 flex items-center text-sm font-semibold text-gray-800">
                            <IndianRupee size={15} />
                            {Number(listing.rent).toLocaleString('en-IN')}
                            <span className="ml-1 font-normal text-gray-500">/ month</span>
                          </p>
                          <p className="mt-2 text-xs text-gray-500">
                            Posted by {listing.ownerName || listing.contactName || 'Student'}
                          </p>
                        </div>
                        <button
                          className="inline-flex h-fit shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-wait disabled:opacity-60"
                          disabled={deletingId === listing._id}
                          onClick={() => handleDelete(listing)}
                          type="button"
                        >
                          <Trash2 size={16} />
                          {deletingId === listing._id ? 'Deleting…' : 'Delete listing'}
                        </button>
                      </div>

                      <div className="mt-5 border-t border-gray-100 pt-4">
                        <h3 className="mb-3 text-sm font-semibold text-gray-900">
                          Student reports
                        </h3>
                        <ul className="space-y-3">
                          {reports.map((report) => (
                            <li
                              className="rounded-xl bg-[#f8faf8] p-4"
                              key={report._id || `${report.reporterId}-${report.reason}`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-sm font-semibold text-gray-800">
                                  {report.reporterName || 'Student'}
                                </p>
                                {report.createdAt && (
                                  <time className="text-xs text-gray-500">
                                    {new Date(report.createdAt).toLocaleDateString('en-IN')}
                                  </time>
                                )}
                              </div>
                              <p className="mt-1 text-sm text-red-700">{report.reason}</p>
                              {report.details && (
                                <p className="mt-1 text-sm leading-5 text-gray-600">
                                  {report.details}
                                </p>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

export default AdminDashboard
