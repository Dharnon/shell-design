import { NextRequest, NextResponse } from "next/server";
import { MOCK_OFFERS } from "@/lib/mock-data";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const regionId = searchParams.get("regionId");
  const supermarketId = searchParams.get("supermarketId");
  const categoryId = searchParams.get("categoryId");
  const search = searchParams.get("search");
  const minDiscount = searchParams.get("minDiscount");
  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const limit = parseInt(searchParams.get("limit") ?? "12", 10);

  let offers = [...MOCK_OFFERS];

  // Filter by region
  if (regionId) {
    offers = offers.filter(
      (o) => o.supermarket.regionId === regionId
    );
  }

  // Filter by supermarket
  if (supermarketId) {
    offers = offers.filter(
      (o) => o.supermarket.id === supermarketId
    );
  }

  // Filter by category
  if (categoryId) {
    offers = offers.filter(
      (o) => o.product.categoryId === categoryId
    );
  }

  // Filter by search term
  if (search) {
    const term = search.toLowerCase();
    offers = offers.filter(
      (o) =>
        o.product.name.toLowerCase().includes(term) ||
        o.product.brand.toLowerCase().includes(term)
    );
  }

  // Filter by minimum discount
  if (minDiscount) {
    const min = parseFloat(minDiscount);
    offers = offers.filter((o) => o.discountPct >= min);
  }

  const total = offers.length;
  const start = (page - 1) * limit;
  const paginated = offers.slice(start, start + limit);

  return NextResponse.json({
    offers: paginated,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}
