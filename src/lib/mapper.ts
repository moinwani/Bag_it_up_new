type SnakeProduct = Record<string, any>;

export function mapProductFromDB(db: SnakeProduct) {
  if (!db) return db;
  return {
    ...db,
    _id: db.id,
    compareAtPrice: db.compare_at_price,
    shortDescription: db.short_description,
    reviewCount: db.review_count,
    newArrival: db.new_arrival,
    isActive: db.is_active,
    seoTitle: db.seo_title,
    seoDescription: db.seo_description,
    sortOrder: db.sort_order,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
  };
}

export function mapProductToDB(product: Record<string, any>) {
  const { compareAtPrice, shortDescription, reviewCount, newArrival, isActive, seoTitle, seoDescription, id, _id, ...rest } = product;
  return {
    ...rest,
    compare_at_price: compareAtPrice ?? product.compare_at_price,
    short_description: shortDescription ?? product.short_description,
    review_count: reviewCount ?? product.review_count,
    new_arrival: newArrival ?? product.new_arrival,
    is_active: isActive ?? product.is_active,
    seo_title: seoTitle ?? product.seo_title,
    seo_description: seoDescription ?? product.seo_description,
  };
}

export function mapCategoryFromDB(db: SnakeProduct) {
  if (!db) return db;
  return {
    ...db,
    _id: db.id,
    sortOrder: db.sort_order,
    isActive: db.is_active,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
  };
}
