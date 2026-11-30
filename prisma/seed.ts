/**
 * Local development data: `npm run db:seed`
 * Wipes the database and the upload folder, then creates sample artists and posts.
 * Every seeded account uses TEST_PASSWORD (development only).
 */
import fs from 'fs/promises';
import path from 'path';
import bcrypt from 'bcryptjs';
import sharp from 'sharp';
import { PrismaClient } from '@prisma/client';
import { generateArtwork } from './seed-art';
import { storeAvatar, storePostImage, uploadDir, type StoredPostImage } from '../src/server/image-store';

const prisma = new PrismaClient();
const TEST_PASSWORD = 'artlume-demo';
const IMAGES_DIR = path.join(__dirname, 'seed-images');
const HOUR = 60 * 60 * 1000;

const MIME: Record<string, string> = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

const USERS = [
  { username: 'benz', displayName: 'Benz', bio: 'วาดแมวทุกวัน ไม่วาดก็นอนไม่หลับ 🐈', avatar: 'kitten.webp' },
  { username: 'mintdraws', displayName: 'Mint Draws', bio: 'สีพาสเทล • ภาพประกอบหนังสือเด็ก', avatar: 'orange-cat.png' },
  { username: 'kaewink', displayName: 'แก้ว Ink', bio: 'งานหมึกและลายเส้น ฝึกทุกเช้า', avatar: 'sketch.webp' },
  { username: 'pao.pixel', displayName: 'Pao Pixel', bio: 'pixel art / ห้องเล็ก ๆ ในจอ', avatar: null },
  { username: 'nunstudio', displayName: 'Nun Studio', bio: 'โปสเตอร์ ตัวอักษร และนิทรรศการ', avatar: null },
  { username: 'fernsketch', displayName: 'Fern', bio: 'สเก็ตช์ระหว่างเดินทาง', avatar: null },
] as const;

type Username = (typeof USERS)[number]['username'];

/** `image` is a file in seed-images/ or `art:<n>` for a generated artwork. */
const POSTS: { author: Username; title: string; description: string; tags: string; image: string }[] = [
  { author: 'benz', title: 'เจ้าขนปุยตอนบ่าย', description: 'ลองลงสีแบบนุ่ม ๆ แสงบ่ายเข้าทางหน้าต่าง', tags: 'cat cute painting', image: 'ragdoll.jpg' },
  { author: 'fernsketch', title: 'เนินเขายามเย็น', description: 'จำสีท้องฟ้าระหว่างทางกลับบ้านมาวาด', tags: 'landscape sunset abstract', image: 'art:0' },
  { author: 'mintdraws', title: 'ส้มนอนกลางวัน', description: 'แมวส้มนอนเล่นบนโซฟา ฝึกเก็บแสงอุ่น ๆ', tags: 'cat cozy photo', image: 'orange-cat.png' },
  { author: 'nunstudio', title: 'วงปีของต้นไม้', description: 'ทดลองจัดองค์ประกอบด้วยวงกลมซ้อน', tags: 'abstract geometric', image: 'art:1' },
  { author: 'kaewink', title: 'Night Study', description: 'ฝึกคุมแสงเงาขนแมวตอนกลางคืน', tags: 'study cat photo', image: 'tabby.jpg' },
  { author: 'nunstudio', title: 'Bauhaus #3', description: 'บล็อกสีและครึ่งวงกลม ชุดที่สามของซีรีส์', tags: 'poster geometric bauhaus', image: 'art:2' },
  { author: 'pao.pixel', title: 'แมวสงสัย', description: 'ลายเส้นเดียวจบ วาดตอนรอรถเมล์', tags: 'cat lineart doodle', image: 'sketch.webp' },
  { author: 'mintdraws', title: 'คลื่นบ่ายวันเสาร์', description: 'เส้นโค้งที่วาดเพลิน ๆ ระหว่างฟังเพลง', tags: 'abstract pattern', image: 'art:3' },
  { author: 'kaewink', title: 'ลูกแมวกับมงกุฎ', description: 'เจ้าหญิงตัวจิ๋วประจำบ้าน', tags: 'cat cute photo', image: 'kitten.webp' },
  { author: 'pao.pixel', title: 'Dot Matrix', description: 'จุดเล็กใหญ่ไล่ระดับ ได้แรงบันดาลใจจากจอเก่า', tags: 'pixel pattern', image: 'art:4' },
  { author: 'nunstudio', title: 'Poster Draft', description: 'ร่างโปสเตอร์งานนิทรรศการปลายปี', tags: 'poster geometric', image: 'art:10' },
  { author: 'fernsketch', title: 'ภูเขาสีคราม', description: 'ภูเขาซ้อนกันหลายชั้นตอนเช้ามืด', tags: 'landscape abstract', image: 'art:5' },
  { author: 'benz', title: 'Target Practice', description: 'วงกลมสีส้มอิฐ เล่นกับจุดศูนย์กลาง', tags: 'geometric color', image: 'art:6' },
  { author: 'mintdraws', title: 'ผ้าห่มลายบล็อก', description: 'ลายผ้าห่มของยาย วาดใหม่ในแบบของเรา', tags: 'pattern bauhaus', image: 'art:7' },
  { author: 'kaewink', title: 'Tide', description: 'น้ำขึ้นน้ำลง ฝึกเส้นโค้งต่อเนื่อง', tags: 'abstract ink', image: 'art:8' },
  { author: 'fernsketch', title: 'ฝนดาว', description: 'จุดแสงไล่สีจากมุมห้อง', tags: 'pattern night', image: 'art:9' },
];

const FOLLOWS: [Username, Username][] = [
  ['benz', 'mintdraws'], ['benz', 'kaewink'], ['benz', 'nunstudio'],
  ['mintdraws', 'benz'], ['mintdraws', 'pao.pixel'], ['kaewink', 'benz'],
  ['pao.pixel', 'mintdraws'], ['nunstudio', 'kaewink'], ['fernsketch', 'mintdraws'], ['fernsketch', 'benz'],
];

const COMMENTS: [Username, number, string][] = [
  ['mintdraws', 0, 'ขนนุ่มมากเลย อยากลูบ'], ['kaewink', 0, 'แสงสวยมาก ชอบตรงหนวด'],
  ['benz', 1, 'โทนสีน่ารักมาก'], ['fernsketch', 2, 'บรรยากาศดีจัง'],
  ['benz', 3, 'แมวส้มคือที่สุด 🧡'], ['nunstudio', 3, 'ลายเส้นเรียบแต่มีชีวิต'],
  ['mintdraws', 5, 'อยากเห็นเวอร์ชันลงสีแล้ว'], ['kaewink', 9, 'ฟอนต์เข้ากับภาพดี'],
];

const SAVES: [Username, number][] = [
  ['benz', 1], ['benz', 3], ['benz', 7], ['benz', 11], ['mintdraws', 0], ['mintdraws', 5],
  ['kaewink', 3], ['kaewink', 6], ['fernsketch', 6], ['pao.pixel', 0], ['nunstudio', 1],
];

const toFile = async (name: string): Promise<File> => {
  if (name.startsWith('art:')) {
    const art = generateArtwork(Number(name.slice(4)));
    const png = await sharp(Buffer.from(art.svg)).png().toBuffer();
    return new File([new Uint8Array(png)], `${name}.png`, { type: 'image/png' });
  }
  const type = MIME[path.extname(name).toLowerCase()];
  if (!type) throw new Error(`Unsupported seed image: ${name}`);
  return new File([new Uint8Array(await fs.readFile(path.join(IMAGES_DIR, name)))], name, { type });
};

async function main() {
  await prisma.$transaction([
    prisma.session.deleteMany(), prisma.save.deleteMany(), prisma.follow.deleteMany(),
    prisma.comment.deleteMany(), prisma.post.deleteMany(), prisma.user.deleteMany(),
  ]);
  await fs.rm(uploadDir(), { recursive: true, force: true });

  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10);
  const users = new Map<Username, string>();
  for (const u of USERS) {
    const avatarKey = u.avatar ? await storeAvatar(await toFile(u.avatar)) : null;
    const user = await prisma.user.create({
      data: { username: u.username, email: `${u.username}@example.test`, displayName: u.displayName, bio: u.bio, passwordHash, avatarKey },
    });
    users.set(u.username, user.id);
  }
  const userId = (name: Username) => users.get(name) as string;

  const images = new Map<string, StoredPostImage>();
  const postIds: string[] = [];
  const now = Date.now();
  for (const [i, p] of POSTS.entries()) {
    const image = images.get(p.image) ?? (await storePostImage(await toFile(p.image)));
    images.set(p.image, image);
    const post = await prisma.post.create({
      data: {
        authorId: userId(p.author), title: p.title, description: p.description,
        tags: p.tags.split(' '), imageKey: image.key, width: image.width, height: image.height,
        blurDataUrl: image.blurDataUrl, createdAt: new Date(now - i * 9 * HOUR),
      },
    });
    postIds.push(post.id);
  }
  const postId = (i: number) => postIds[i] as string;

  await prisma.follow.createMany({ data: FOLLOWS.map(([a, b]) => ({ followerId: userId(a), followingId: userId(b) })) });
  await prisma.comment.createMany({
    data: COMMENTS.map(([u, i, body], n) => ({ authorId: userId(u), postId: postId(i), body, createdAt: new Date(now - (90 - n * 5) * 60_000) })),
  });
  await prisma.save.createMany({ data: SAVES.map(([u, i]) => ({ userId: userId(u), postId: postId(i) })) });

  // eslint-disable-next-line no-console -- CLI output
  console.log(`Seeded ${USERS.length} users and ${POSTS.length} posts. Password for every account: ${TEST_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
