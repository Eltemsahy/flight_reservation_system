import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import FlightCard from '../components/FlightCard';
import Navbar from '../../../shared/components/Navbar';
import { getFlights } from '../api/flightsApi';
import Pagination from '../../../shared/components/Pagination';
import { DEFAULT_PAGE_SIZE } from '../../../shared/constants/pagination';
import { getErrorMessage } from '../../../shared/api/client';
import type { Flight } from '../../../types';

const Flights = () => {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const [showAll, setShowAll] = useState(false);
  const [page, setPage] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);

  const fetchFlights = useCallback(async (controller?: AbortController) => {
    try {
      setLoading(true);
      setError(null);

      // Extract params from URL
      const filters: Record<string, string | number> = {};
      if (!showAll) {
        for (const field of ['departure_code', 'destination_code', 'departure_date']) {
          const value = searchParams.get(field);
          if (value) filters[field] = `eq.${value}`;
        }
      }
      filters.limit = DEFAULT_PAGE_SIZE + 1;
      filters.offset = page * DEFAULT_PAGE_SIZE;

      const response = await getFlights(filters, controller?.signal);
      setFlights(response.data.slice(0, DEFAULT_PAGE_SIZE));
      setHasNextPage(response.data.length > DEFAULT_PAGE_SIZE);
    } catch (err) {
      if (err instanceof Error && err.name === 'CanceledError') {
        return;
      }
      setError(getErrorMessage(err, 'Failed to fetch flights'));
      setFlights([]);
      setHasNextPage(false);
    } finally {
      setLoading(false);
    }
  }, [showAll, searchParams, page]);

  useEffect(() => {
    const controller = new AbortController();
    fetchFlights(controller);
    return () => controller.abort();
  }, [fetchFlights]);

  useEffect(() => {
    setPage(0);
  }, [searchParams, showAll]);

  const retry = () => fetchFlights();

  return (
    <>
      <Navbar />
      <div className="container py-4">
        <div className="d-flex justify-content-between mb-4">
          <h2>{showAll ? "All Flights" : "Search Results"}</h2>
          <button 
            className="btn btn-outline-primary" 
            onClick={() => {
              setShowAll(!showAll);
              setPage(0);
            }}
          >
            {showAll ? "Show Search Results" : "Show All Flights"}
          </button>
        </div>

        {error && (
          <div className="alert alert-danger">
            <strong>Error:</strong> {error}
            <button 
              className="btn btn-sm btn-danger mt-2" 
              onClick={retry}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-2">Fetching flight data...</p>
          </div>
        ) : flights.length === 0 ? (
          <div className="alert alert-warning">
            {showAll ? "No flights found." : "No matching flights. Try different search criteria."}
          </div>
        ) : (
          <div className="row g-4">
            {flights.map((flight) => (
              <div key={flight.id} className="col-md-6 col-lg-4">
                <FlightCard flight={flight} />
              </div>
            ))}
          </div>
        )}
        {!loading && (flights.length > 0 || page > 0) && (
          <Pagination
            page={page}
            hasPrevious={page > 0}
            hasNext={hasNextPage}
            onPrevious={() => setPage((currentPage) => currentPage - 1)}
            onNext={() => setPage((currentPage) => currentPage + 1)}
          />
        )}
      </div>
    </>
  );
};

export default Flights;