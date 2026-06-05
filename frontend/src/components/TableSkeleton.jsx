import { Fragment } from 'react';

export function TableSkeleton({ rows = 5 }) {
  return (
    <Fragment>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="skeleton-row">
          <td>
            <div className="skeleton skeleton-circle" />
          </td>
          <td>
            <div className="skeleton skeleton-line w-80" />
          </td>
          <td>
            <div className="skeleton skeleton-line w-100" />
          </td>
          <td>
            <div className="skeleton skeleton-line w-60" />
          </td>
          <td>
            <div className="skeleton skeleton-line w-40" />
          </td>
          <td>
            <div className="skeleton skeleton-line w-40" />
          </td>
          <td>
            <div className="skeleton skeleton-line w-50" />
          </td>
          <td>
            <div className="skeleton skeleton-line w-70" />
          </td>
          <td>
            <div className="skeleton skeleton-line w-90" />
          </td>
        </tr>
      ))}
    </Fragment>
  );
}
