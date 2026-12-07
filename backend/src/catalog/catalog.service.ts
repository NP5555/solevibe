import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateCategoryDto,
  CreateProductDto,
  UpdateProductDto,
  UpdateVariantStockDto,
  VariantInputDto,
} from './dto/catalog.dto';

export interface ProductFilterQuery {
  category?: string;
  size?: string;
  color?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  includeInactive?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'rating';
}

@Injectable()
export class CatalogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listCategories(includeInactive = false) {
    return this.prisma.category.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
    });
  }

  async createCategory(dto: CreateCategoryDto, actor: AuthUser) {
    const cat = await this.prisma.category.create({ data: dto });
    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'CATEGORY_CREATED',
      entityType: 'Category',
      entityId: cat.id,
      details: { slug: cat.slug },
    });
    return cat;
  }

  async listProducts(query: ProductFilterQuery) {
    const where: Prisma.ProductWhereInput = {};
    if (!query.includeInactive) where.isActive = true;
    if (query.featured) where.isFeatured = true;
    if (query.category && query.category !== 'all') {
      where.category = { slug: query.category };
    }
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.pricePkr = {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      };
    }
    if (query.search) {
      const q = query.search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { skuPrefix: { contains: q, mode: 'insensitive' } },
        { shortDescription: { contains: q, mode: 'insensitive' } },
      ];
    }
    if (query.size || query.color) {
      where.variants = {
        some: {
          isActive: true,
          stockQty: { gt: 0 },
          ...(query.size ? { size: query.size } : {}),
          ...(query.color ? { color: { equals: query.color, mode: 'insensitive' } } : {}),
        },
      };
    }

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      query.sort === 'price_asc'
        ? { pricePkr: 'asc' }
        : query.sort === 'price_desc'
          ? { pricePkr: 'desc' }
          : query.sort === 'rating'
            ? { ratingAvg: 'desc' }
            : { createdAt: 'desc' };

    return this.prisma.product.findMany({
      where,
      orderBy,
      include: {
        category: true,
        variants: { orderBy: [{ color: 'asc' }, { size: 'asc' }] },
      },
    });
  }

  async getProductBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        variants: { orderBy: [{ color: 'asc' }, { size: 'asc' }] },
      },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async createProduct(dto: CreateProductDto, actor: AuthUser) {
    const { variants, ...data } = dto;
    const defaultVariants: VariantInputDto[] =
      variants && variants.length > 0
        ? variants
        : ['39', '40', '41', '42', '43', '44'].map((size) => ({
            sku: `${dto.skuPrefix}-BLK-${size}`,
            color: 'Black',
            colorHex: '#1C1917',
            size,
            stockQty: 10,
            lowStockThreshold: 3,
          }));

    const product = await this.prisma.product.create({
      data: {
        ...data,
        galleryJson: data.galleryJson ?? [data.imageUrl],
        variants: { create: defaultVariants },
      },
      include: { category: true, variants: true },
    });

    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'PRODUCT_CREATED',
      entityType: 'Product',
      entityId: product.id,
      details: { skuPrefix: product.skuPrefix, pricePkr: product.pricePkr },
    });
    return product;
  }

  async updateProduct(id: string, dto: UpdateProductDto, actor: AuthUser) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Product not found');

    const updated = await this.prisma.product.update({
      where: { id },
      data: dto,
      include: { category: true, variants: true },
    });

    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'PRODUCT_UPDATED',
      entityType: 'Product',
      entityId: id,
      details: dto as Record<string, unknown>,
    });
    return updated;
  }

  async updateVariantStock(variantId: string, dto: UpdateVariantStockDto, actor: AuthUser) {
    const existing = await this.prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!existing) throw new NotFoundException('Variant not found');

    const updated = await this.prisma.productVariant.update({
      where: { id: variantId },
      data: dto,
    });

    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'VARIANT_STOCK_UPDATED',
      entityType: 'ProductVariant',
      entityId: variantId,
      details: { sku: updated.sku, from: existing.stockQty, to: updated.stockQty },
    });
    return updated;
  }

  async addVariant(productId: string, dto: VariantInputDto, actor: AuthUser) {
    const prod = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!prod) throw new NotFoundException('Product not found');

    const variant = await this.prisma.productVariant.create({
      data: { ...dto, productId },
    });
    await this.audit.log({
      actorId: actor.sub,
      actorEmail: actor.email,
      action: 'VARIANT_ADDED',
      entityType: 'ProductVariant',
      entityId: variant.id,
      details: { sku: variant.sku },
    });
    return variant;
  }
}
