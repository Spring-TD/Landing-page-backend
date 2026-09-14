import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Module,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IsBoolean, IsInt, IsOptional, IsString, MaxLength } from 'class-validator';
import { AuthModule, JwtAuthGuard } from './auth';
import { Faq, Message, Page, Post as PostEntity, PricingPlan } from './entities';

class PageDto {
  @IsString() @MaxLength(200) title: string;
  @IsOptional() @IsString() @MaxLength(400) description?: string;
  @IsString() content: string;
  @IsOptional() @IsBoolean() published?: boolean;
}

class PostDto {
  @IsString() @MaxLength(200) title: string;
  @IsString() @MaxLength(200) slug: string;
  @IsOptional() @IsString() excerpt?: string;
  @IsOptional() @IsString() content?: string;
  @IsOptional() @IsString() @MaxLength(60) tag?: string;
  @IsOptional() @IsBoolean() published?: boolean;
}

class PlanDto {
  @IsString() @MaxLength(120) name: string;
  @IsOptional() @IsString() @MaxLength(160) audience?: string;
  @IsOptional() @IsString() @MaxLength(60) price?: string;
  @IsOptional() @IsString() @MaxLength(60) unit?: string;
  @IsOptional() @IsString() features?: string;
  @IsOptional() @IsBoolean() highlighted?: boolean;
  @IsOptional() @IsInt() sortOrder?: number;
}

class FaqDto {
  @IsString() @MaxLength(300) question: string;
  @IsString() answer: string;
  @IsOptional() @IsInt() sortOrder?: number;
}

function assertValidSections(content: string) {
  try {
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed)) throw new Error('not an array');
  } catch {
    throw new BadRequestException('content must be a JSON array of sections');
  }
}

@UseGuards(JwtAuthGuard)
@Controller('admin')
export class AdminController {
  constructor(
    @InjectRepository(Page) private pages: Repository<Page>,
    @InjectRepository(PostEntity) private posts: Repository<PostEntity>,
    @InjectRepository(PricingPlan) private plans: Repository<PricingPlan>,
    @InjectRepository(Faq) private faqs: Repository<Faq>,
    @InjectRepository(Message) private messages: Repository<Message>,
  ) {}

  /* ---------------- Pages ---------------- */

  @Get('pages')
  listPages() {
    return this.pages.find({ order: { slug: 'ASC' } });
  }

  @Get('pages/:slug')
  async getPage(@Param('slug') slug: string) {
    const page = await this.pages.findOne({ where: { slug } });
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  @Put('pages/:slug')
  async updatePage(@Param('slug') slug: string, @Body() dto: PageDto) {
    assertValidSections(dto.content);
    let page = await this.pages.findOne({ where: { slug } });
    if (!page) page = this.pages.create({ slug, title: dto.title, content: dto.content });
    page.title = dto.title;
    page.description = dto.description ?? page.description;
    page.content = dto.content;
    page.published = dto.published ?? true;
    return this.pages.save(page);
  }

  /* ---------------- Posts ---------------- */

  @Get('posts')
  listPosts() {
    return this.posts.find({ order: { createdAt: 'DESC' } });
  }

  @Post('posts')
  createPost(@Body() dto: PostDto) {
    return this.posts.save(this.posts.create({ ...dto, published: dto.published ?? true }));
  }

  @Put('posts/:id')
  async updatePost(@Param('id', ParseIntPipe) id: number, @Body() dto: PostDto) {
    const post = await this.posts.findOne({ where: { id } });
    if (!post) throw new NotFoundException('Post not found');
    Object.assign(post, dto);
    return this.posts.save(post);
  }

  @Delete('posts/:id')
  async deletePost(@Param('id', ParseIntPipe) id: number) {
    await this.posts.delete(id);
    return { ok: true };
  }

  /* ---------------- Pricing ---------------- */

  @Get('pricing')
  listPlans() {
    return this.plans.find({ order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  @Post('pricing')
  createPlan(@Body() dto: PlanDto) {
    return this.plans.save(this.plans.create(dto));
  }

  @Put('pricing/:id')
  async updatePlan(@Param('id', ParseIntPipe) id: number, @Body() dto: PlanDto) {
    const plan = await this.plans.findOne({ where: { id } });
    if (!plan) throw new NotFoundException('Plan not found');
    Object.assign(plan, dto);
    return this.plans.save(plan);
  }

  @Delete('pricing/:id')
  async deletePlan(@Param('id', ParseIntPipe) id: number) {
    await this.plans.delete(id);
    return { ok: true };
  }

  /* ---------------- FAQs ---------------- */

  @Get('faqs')
  listFaqs() {
    return this.faqs.find({ order: { sortOrder: 'ASC', id: 'ASC' } });
  }

  @Post('faqs')
  createFaq(@Body() dto: FaqDto) {
    return this.faqs.save(this.faqs.create(dto));
  }

  @Put('faqs/:id')
  async updateFaq(@Param('id', ParseIntPipe) id: number, @Body() dto: FaqDto) {
    const faq = await this.faqs.findOne({ where: { id } });
    if (!faq) throw new NotFoundException('FAQ not found');
    Object.assign(faq, dto);
    return this.faqs.save(faq);
  }

  @Delete('faqs/:id')
  async deleteFaq(@Param('id', ParseIntPipe) id: number) {
    await this.faqs.delete(id);
    return { ok: true };
  }

  /* ---------------- Messages ---------------- */

  @Get('messages')
  listMessages() {
    return this.messages.find({ order: { createdAt: 'DESC' } });
  }

  @Delete('messages/:id')
  async deleteMessage(@Param('id', ParseIntPipe) id: number) {
    await this.messages.delete(id);
    return { ok: true };
  }
}

@Module({
  imports: [AuthModule, TypeOrmModule.forFeature([Page, PostEntity, PricingPlan, Faq, Message])],
  controllers: [AdminController],
})
export class AdminModule {}
