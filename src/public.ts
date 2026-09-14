import { Body, Controller, Get, Module, NotFoundException, Param, Post } from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';
import { Faq, Message, Page, Post as PostEntity, PricingPlan } from './entities';

function parsePage(page: Page) {
  let sections: any[] = [];
  try {
    sections = JSON.parse(page.content || '[]');
  } catch {
    sections = [];
  }
  return {
    slug: page.slug,
    title: page.title,
    description: page.description,
    sections,
    updatedAt: page.updatedAt,
  };
}

export class ContactDto {
  @IsString()
  @MaxLength(120)
  name: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  company?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  topic?: string;

  @IsString()
  @MaxLength(4000)
  message: string;
}

@Controller('public')
export class PublicController {
  constructor(
    @InjectRepository(Page) private pages: Repository<Page>,
    @InjectRepository(PostEntity) private posts: Repository<PostEntity>,
    @InjectRepository(PricingPlan) private plans: Repository<PricingPlan>,
    @InjectRepository(Faq) private faqs: Repository<Faq>,
    @InjectRepository(Message) private messages: Repository<Message>,
  ) {}

  @Get('bootstrap')
  async bootstrap() {
    const [pages, posts, pricing, faqs] = await Promise.all([
      this.pages.find({ where: { published: true } }),
      this.posts.find({ where: { published: true }, order: { createdAt: 'DESC' } }),
      this.plans.find({ order: { sortOrder: 'ASC', id: 'ASC' } }),
      this.faqs.find({ order: { sortOrder: 'ASC', id: 'ASC' } }),
    ]);
    return {
      pages: pages.map(parsePage),
      posts: posts.map((p) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        content: p.content,
        tag: p.tag,
        createdAt: p.createdAt,
      })),
      pricing: pricing.map((p) => ({
        id: p.id,
        name: p.name,
        audience: p.audience,
        price: p.price,
        unit: p.unit,
        features: p.features.split('\n').map((f) => f.trim()).filter(Boolean),
        highlighted: p.highlighted,
      })),
      faqs: faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer })),
    };
  }

  @Get('pages/:slug')
  async page(@Param('slug') slug: string) {
    const page = await this.pages.findOne({ where: { slug, published: true } });
    if (!page) throw new NotFoundException('Page not found');
    return parsePage(page);
  }

  @Get('posts')
  async allPosts() {
    const posts = await this.posts.find({
      where: { published: true },
      order: { createdAt: 'DESC' },
    });
    return posts.map((p) => ({
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      tag: p.tag,
      createdAt: p.createdAt,
    }));
  }

  @Get('posts/:slug')
  async post(@Param('slug') slug: string) {
    const post = await this.posts.findOne({ where: { slug, published: true } });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  @Post('messages')
  async contact(@Body() dto: ContactDto) {
    const msg = this.messages.create({
      name: dto.name,
      email: dto.email,
      company: dto.company || '',
      topic: dto.topic || 'general',
      message: dto.message,
    });
    await this.messages.save(msg);
    return { ok: true, message: 'Thank you — the Spring team will be in touch shortly.' };
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Page, PostEntity, PricingPlan, Faq, Message])],
  controllers: [PublicController],
})
export class PublicModule {}
