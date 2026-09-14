import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('pages')
export class Page {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  slug: string;

  @Column()
  title: string;

  @Column({ default: '' })
  description: string;

  /** JSON string — array of content sections rendered by the frontend */
  @Column('text')
  content: string;

  @Column({ default: true })
  published: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('posts')
export class Post {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  slug: string;

  @Column()
  title: string;

  @Column('text', { default: '' })
  excerpt: string;

  @Column('text', { default: '' })
  content: string;

  @Column({ default: 'Insight' })
  tag: string;

  @Column({ default: true })
  published: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

@Entity('pricing_plans')
export class PricingPlan {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ default: '' })
  audience: string;

  @Column({ default: '' })
  price: string;

  @Column({ default: '' })
  unit: string;

  /** newline-separated feature list */
  @Column('text', { default: '' })
  features: string;

  @Column({ default: false })
  highlighted: boolean;

  @Column({ default: 0 })
  sortOrder: number;
}

@Entity('faqs')
export class Faq {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  question: string;

  @Column('text')
  answer: string;

  @Column({ default: 0 })
  sortOrder: number;
}

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  email: string;

  @Column({ default: '' })
  company: string;

  @Column({ default: 'general' })
  topic: string;

  @Column('text')
  message: string;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity('admin_users')
export class AdminUser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column({ default: 'Administrator' })
  name: string;
}
