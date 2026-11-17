
const apartments = [
  {
    name: "Modern Downtown Apartment",
    location: "Downtown Los Angeles",
    price: "$1,850/month",
    bedrooms: "2 Bedrooms",
  },
  {
    name: "Campus View Residence",
    location: "University District",
    price: "$1,450/month",
    bedrooms: "1 Bedroom",
  },
  {
    name: "Sunset Garden Apartments",
    location: "West Los Angeles",
    price: "$2,100/month",
    bedrooms: "3 Bedrooms",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-12 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <header className="mb-12">
          <nav aria-label="Main navigation" className="mb-6">
  <a href="/" className="inline-flex items-center gap-2 text-blue-700 hover:underline">
    <img
      src="/globe.svg"
      alt=""
      aria-hidden="true"
      width={24}
      height={24}
    />
    <span>Home</span>
  </a>
</nav>
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-blue-600">
            Neighborhood Listing Platform
          </p>

          <h1 className="mb-4 text-4xl font-bold">
            Welcome to Neighborhood Listing Platform
          </h1>

          <p className="text-lg text-slate-600">
            Discover apartments and housing opportunities
            in your neighborhood.
          </p>
        </header>

        <section>
          <h2 className="mb-6 text-2xl font-semibold">
            Available Apartments
          </h2>

          <div className="grid gap-6 md:grid-cols-3">
            {apartments.map((apartment) => (
              <article
                key={apartment.name}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
               <div className="mb-5">
  <img
    src="/images/apartment.jpg"
    alt={`Sample apartment building photo for ${apartment.name}`}
    className="h-48 w-full rounded-lg object-cover"
    width={800}
    height={600}
  />
</div>

                <h3 className="mb-2 text-xl font-bold">
                  {apartment.name}
                </h3>

                <p className="mb-2 text-slate-600">
                  {apartment.location}
                </p>

                <p className="mb-4 text-sm text-slate-500">
                  {apartment.bedrooms}
                </p>

                <p className="text-lg font-bold text-blue-700">
                  {apartment.price}
                </p>
              </article>
            ))}
          </div>
        </section>
<section className="mt-12 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
  <h2 className="mb-4 text-2xl font-semibold">
    Local Business Partners
  </h2>

  <div className="overflow-hidden rounded-lg bg-amber-50">
    <img
      src="/images/coffee-shop.jpg.avif"
      alt="Coffee shop interior featured in a sample local business advertisement"
      width={1200}
      height={600}
      className="h-48 w-full object-cover md:h-64"
    />

    <div className="p-5">
      <h3 className="text-xl font-bold">
        Neighborhood Coffee Shop
      </h3>

      <p className="mt-2 text-slate-600">
        Sample advertisement showcasing a neighborhood business.
      </p>

      <p className="mt-3 text-sm font-semibold text-amber-800">
        Sample Partner Advertisement
      </p>
    </div>
  </div>
</section>
        <footer className="mt-16 border-t border-slate-200 pt-6 text-center text-sm text-slate-500">
          Neighborhood Listing Platform | Student Project
        </footer>
      </div>
    </main>
  );
}
