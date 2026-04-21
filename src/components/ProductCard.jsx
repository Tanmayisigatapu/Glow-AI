import React from "react";

export default function ProductCard({ product }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-rose-100 bg-white transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(224,151,143,0.15)]">
      <div className="flex gap-3 p-3">
        <img
          src={product.image}
          alt={product.name}
          className="h-20 w-20 rounded-xl object-cover"
          loading="lazy"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-sm font-semibold text-stone-900">{product.name}</h3>
            <span className="rounded-md bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700">₹{product.price}</span>
          </div>

          <p className="mt-1 text-xs text-stone-500">{product.category}</p>
          <p className="mt-2 line-clamp-2 text-xs text-stone-600">{product.description}</p>

          <div className="mt-2 flex flex-wrap gap-1">
            {product.skinTypes.map((type) => (
              <span key={type} className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] uppercase tracking-wide text-amber-700">
                {type}
              </span>
            ))}
          </div>

          {product.demoLink && (
            <a
              href={product.demoLink}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
            >
              View Demo Link
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
