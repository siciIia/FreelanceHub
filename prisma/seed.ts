// @ts-nocheck
import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  const artem = await db.user.create({ data: { name: 'Артём Волков', email: 'artem@example.com', role: 'freelancer', title: 'Full-Stack разработчик', hourlyRate: 3500, location: 'Москва', bio: 'Full-Stack разработчик с 7 летним опытом.', skills: JSON.stringify(['React', 'Next.js', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker']), avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=ArtemVolkov' } })
  const elena = await db.user.create({ data: { name: 'Елена Смирнова', email: 'elena@example.com', role: 'freelancer', title: 'UI/UX Дизайнер', hourlyRate: 3000, location: 'Санкт-Петербург', bio: 'Дизайнер интерфейсов.', skills: JSON.stringify(['Figma', 'UI/UX', 'Adobe XD', 'Sketch', 'Прототипирование']), avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=ElenaSmirnova' } })
  const maria = await db.user.create({ data: { name: 'Мария Иванова', email: 'maria@example.com', role: 'freelancer', title: 'Копирайтер', hourlyRate: 1500, location: 'Казань', bio: 'Профессиональный копирайтер.', skills: JSON.stringify(['Копирайтинг', 'SEO', 'SMM', 'Контент-маркетинг']), avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=MariaIvanova' } })
  const olga = await db.user.create({ data: { name: 'Ольга Новикова', email: 'olga@example.com', role: 'freelancer', title: 'AI / ML инженер', hourlyRate: 5000, location: 'Новосибирск', bio: 'Разработка ML-моделей и AI-решений.', skills: JSON.stringify(['Python', 'PyTorch', 'TensorFlow', 'NLP', 'Computer Vision', 'MLOps']), avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=OlgaNovikova' } })
  const alexey = await db.user.create({ data: { name: 'Алексей Петров', email: 'alexey@example.com', role: 'freelancer', title: 'DevOps инженер', hourlyRate: 4500, location: 'Екатеринбург', bio: 'Настройка CI/CD, Kubernetes.', skills: JSON.stringify(['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Terraform', 'Linux']), avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=AlexeyPetrov' } })
  const dmitry = await db.user.create({ data: { name: 'Дмитрий Козлов', email: 'dmitry@example.com', role: 'freelancer', title: 'Мобильный разработчик', hourlyRate: 4000, location: 'Нижний Новгород', bio: 'Flutter и React Native разработчик.', skills: JSON.stringify(['Flutter', 'React Native', 'Dart', 'Swift', 'Kotlin', 'Firebase']), avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=DmitryKozlov' } })

  const ivan = await db.user.create({ data: { name: 'Иван Сидоров', email: 'ivan-client@example.com', role: 'client', title: 'CEO', location: 'Москва', bio: 'Ищу исполнителей для проектов моей компании.', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=IvanSidorov' } })
  const pavel = await db.user.create({ data: { name: 'Павел Громов', email: 'pavel-client@example.com', role: 'client', title: 'CTO', location: 'Санкт-Петербург', bio: 'Техническое руководство и поиск подрядчиков.', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=PavelGromov' } })
  const anna = await db.user.create({ data: { name: 'Анна Белова', email: 'anna-client@example.com', role: 'client', title: 'Маркетолог', location: 'Казань', bio: 'Нужны дизайн и контент.', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=AnnaBelova' } })

   // --- Categories ---
  await db.category.createMany({ data: [
    { name: 'AI и Machine Learning', slug: 'ai-ml', icon: '🤖', description: 'Проекты на базе искусственного интеллекта' },
    { name: 'DevOps', slug: 'devops', icon: '🔧', description: 'Автоматизация, CI/CD, инфраструктура' },
    { name: 'Анимация и видео', slug: 'animation-video', icon: '🎬', description: 'Создание анимаций и видеоматериалов' },
    { name: 'Веб-разработка', slug: 'web-development', icon: '💻', description: 'Сайты, веб-приложения, SPA' },
    { name: 'Дизайн', slug: 'design', icon: '🎨', description: 'UI/UX, графический дизайн, брендинг' },
    { name: 'Копирайтинг', slug: 'copywriting', icon: '✍️', description: 'Тексты, статьи, контент' },
    { name: 'Маркетинг', slug: 'marketing', icon: '📈', description: 'SMM, SEO, рекламные кампании' },
    { name: 'Мобильная разработка', slug: 'mobile-development', icon: '📱', description: 'iOS, Android, Flutter, React Native' },
  ] })
  
  const jobs = [
    { title: 'Разработка Flutter-приложения для доставки еды', description: 'Мобильное приложение для доставки еды с каталогом, корзиной и оплатой.', category: 'Мобильная разработка', budget: 150000, budgetType: 'fixed', deadline: '2 месяца', clientId: pavel.id, skills: JSON.stringify(['Flutter', 'Dart', 'Firebase', 'REST API']) },
    { title: 'Разработка SPA для CRM-системы', description: 'Одностраничное приложение для CRM. Модули: клиенты, сделки, задачи, аналитика.', category: 'Веб-разработка', budget: 200000, budgetType: 'fixed', deadline: '3 месяца', clientId: ivan.id, skills: JSON.stringify(['React', 'TypeScript', 'Tailwind CSS']) },
    { title: 'Написание серии SEO-статей для IT-блога', description: '10 SEO-статей для IT-блога. Облачные технологии, DevOps, кибербезопасность.', category: 'Копирайтинг', budget: 30000, budgetType: 'fixed', deadline: '3 недели', clientId: anna.id, skills: JSON.stringify(['Копирайтинг', 'SEO']) },
    { title: 'Редизайн корпоративного сайта с анимациями', description: 'Полный редизайн корпоративного сайта с анимациями и улучшенным UX.', category: 'Дизайн', budget: 120000, budgetType: 'fixed', deadline: '1.5 месяца', clientId: pavel.id, skills: JSON.stringify(['Figma', 'UI/UX', 'CSS анимации']) },
    { title: 'Дизайн мобильного приложения для фитнеса', description: 'Дизайн приложения для фитнес-клуба: тренировки, профили, запись.', category: 'Дизайн', budget: 80000, budgetType: 'fixed', deadline: '3 недели', clientId: anna.id, skills: JSON.stringify(['Figma', 'Прототипирование']) },
    { title: 'Настройка CI/CD пайплайна и DevOps-инфраструктуры', description: 'CI/CD на GitHub Actions. Docker, AWS, мониторинг Prometheus + Grafana.', category: 'DevOps', budget: 100000, budgetType: 'fixed', deadline: '2 недели', clientId: ivan.id, skills: JSON.stringify(['Docker', 'AWS', 'GitHub Actions', 'Kubernetes']) },
    { title: 'Создание промо-видео для запуска продукта', description: '60-секундное промо-видео. Анимация, озвучка, субтитры.', category: 'Анимация и видео', budget: 50000, budgetType: 'fixed', deadline: '1 неделя', clientId: anna.id, skills: JSON.stringify(['After Effects', 'Моушн-дизайн']) },
    { title: 'Разработка AI-чатбота для поддержки клиентов', description: 'AI-чатбот для поддержки. NLP/LLM, Python бэкенд.', category: 'AI и Machine Learning', budget: 250000, budgetType: 'fixed', deadline: '2 месяца', clientId: ivan.id, skills: JSON.stringify(['Python', 'NLP', 'LLM', 'REST API']) },
  ]
  const createdJobs = []
  for (const j of jobs) createdJobs.push(await db.job.create({ data: j }))

  await db.response.createMany({ data: [
    { message: 'Имею большой опыт на Flutter. Могу начать через 2 дня.', price: 130000, duration: '1.5 месяца', jobId: createdJobs[0].id, freelancerId: dmitry.id },
    { message: 'Есть опыт с Яндекс Картами и ЮKassa. Срок — 6 недель.', price: 140000, duration: '6 недель', jobId: createdJobs[0].id, freelancerId: artem.id },
    { message: 'Могу разработать SPA за 2.5 месяца.', price: 180000, duration: '2.5 месяца', jobId: createdJobs[1].id, freelancerId: artem.id },
    { message: 'Пишу технические статьи 4 года. Сдам за 2 недели.', price: 28000, duration: '2 недели', jobId: createdJobs[2].id, freelancerId: maria.id },
    { message: 'Есть опыт редизайна с анимациями.', price: 110000, duration: '1 месяц', jobId: createdJobs[3].id, freelancerId: elena.id },
    { message: 'CI/CD на GitHub Actions с Docker.', price: 90000, duration: '2 недели', jobId: createdJobs[5].id, freelancerId: alexey.id },
    { message: 'AI-чатбот с LLM. LangChain + FastAPI.', price: 220000, duration: '7 недель', jobId: createdJobs[7].id, freelancerId: olga.id },
  ] })

  await db.portfolio.createMany({ data: [
    { title: 'E-commerce платформа', description: 'Интернет-магазин с каталогом и оплатой.', imageUrl: '', projectUrl: '', category: 'Веб-разработка', technologies: JSON.stringify(['Next.js', 'TypeScript', 'Prisma', 'Stripe']), freelancerId: artem.id },
    { title: 'Дизайн мобильного банка', description: 'Редизайн мобильного приложения банка. 50+ экранов.', imageUrl: '', projectUrl: '', category: 'Дизайн', technologies: JSON.stringify(['Figma', 'Прототипирование']), freelancerId: elena.id },
    { title: 'Серия SEO-статей для SaaS', description: '20 статей для блога. 5000 просмотров/месяц.', imageUrl: '', projectUrl: '', category: 'Копирайтинг', technologies: JSON.stringify(['SEO', 'Копирайтинг']), freelancerId: maria.id },
    { title: 'ML-модель классификации', description: 'Классификация изображений. Точность 97.3%.', imageUrl: '', projectUrl: '', category: 'AI и Machine Learning', technologies: JSON.stringify(['Python', 'PyTorch']), freelancerId: olga.id },
    { title: 'Kubernetes кластер для стартапа', description: 'K8s на AWS с автоскейлингом.', imageUrl: '', projectUrl: '', category: 'DevOps', technologies: JSON.stringify(['Kubernetes', 'AWS', 'Terraform']), freelancerId: alexey.id },
    { title: 'Приложение для доставки', description: 'Flutter-приложение с отслеживанием курьера.', imageUrl: '', projectUrl: '', category: 'Мобильная разработка', technologies: JSON.stringify(['Flutter', 'Dart', 'Firebase']), freelancerId: dmitry.id },
  ] })

  await db.rating.createMany({ data: [
    { score: 5, review: 'Отличный разработчик! Всё в срок.', raterId: ivan.id, ratedId: artem.id, jobId: createdJobs[1].id },
    { score: 4, review: 'Хорошая работа.', raterId: pavel.id, ratedId: elena.id, jobId: createdJobs[3].id },
    { score: 5, review: 'Профессиональный подход!', raterId: anna.id, ratedId: maria.id, jobId: createdJobs[2].id },
    { score: 5, review: 'Сложная задача решена блестяще.', raterId: ivan.id, ratedId: olga.id, jobId: createdJobs[7].id },
    { score: 4, review: 'Всё работает. Результат отличный.', raterId: ivan.id, ratedId: alexey.id, jobId: createdJobs[5].id },
    { score: 5, review: 'Приложение работает отлично!', raterId: pavel.id, ratedId: dmitry.id, jobId: createdJobs[0].id },
    { score: 5, review: 'Красивый дизайн. Рекомендую.', raterId: anna.id, ratedId: elena.id },
  ] })

  console.log('✅ Seed complete')
}

main().catch(console.error).finally(() => db.$disconnect())