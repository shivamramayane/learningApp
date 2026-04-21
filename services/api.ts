// services/api.ts
import { ENDPOINTS, } from '@/constants';
import { secureStorage } from './secureStorage';
import { STORAGE_KEYS } from '@/constants';

// ─── Error Class ────────────────────────────────────────────────────────────
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public data?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ─── Config ─────────────────────────────────────────────────────────────────
const REQUEST_TIMEOUT_MS = 10000; // 10 seconds
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

// ─── Helpers ────────────────────────────────────────────────────────────────
async function getAuthToken(): Promise<string | null> {
  return secureStorage.get(STORAGE_KEYS.AUTH_TOKEN);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new ApiError(0, `Request timed out after ${ms / 1000}s`)), ms)
  );
  return Promise.race([promise, timeout]);
}

function isRetryableError(error: unknown): boolean {
  if (error instanceof ApiError) {
    // Retry on network errors (status 0) or server errors (5xx)
    return error.status === 0 || error.status >= 500;
  }
  return false;
}

// ─── Core Request with Retry + Timeout ──────────────────────────────────────
async function request<T>(
  url: string,
  options: RequestInit = {},
  requiresAuth = false,
  retries = MAX_RETRIES
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (requiresAuth) {
    const token = await getAuthToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const fetchPromise = fetch(url, { ...options, headers });
      const response = await withTimeout(fetchPromise, REQUEST_TIMEOUT_MS);

      let data: unknown;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        const message =
          (data as { message?: string })?.message ||
          `Request failed with status ${response.status}`;
        throw new ApiError(response.status, message, data);
      }

      return data as T;
    } catch (error: unknown) {
      lastError = error;

      // Don't retry client errors (4xx) or non-retryable errors
      if (!isRetryableError(error)) break;

      if (attempt < retries) {
        const delay = RETRY_DELAY_MS * Math.pow(2, attempt); // exponential back-off
        console.warn(`[API] Attempt ${attempt + 1} failed, retrying in ${delay}ms...`, error);
        await sleep(delay);
      }
    }
  }

  // All retries exhausted
  if (lastError instanceof ApiError) throw lastError;
  throw new ApiError(0, 'Network error. Please check your connection.');
}

// ─── Auth Endpoints ──────────────────────────────────────────────────────────
export const authApi = {
  login: async (username: string, password: string) => {
    const response = await request<{
      accessToken: string;
      refreshToken: string;
      id: number;
      email: string;
      firstName: string;
      lastName: string;
      image: string;
    }>(ENDPOINTS.LOGIN, {
      method: 'POST',
      body: JSON.stringify({ username, password, expiresInMins: 60 }),
    });
    
    return response;
  },

  register: (name: string, email: string, password: string) =>
    request<{ id: number; firstName: string; email: string }>(
      ENDPOINTS.REGISTER,
      {
        method: 'POST',
        body: JSON.stringify({
          firstName: name.split(' ')[0],
          lastName: name.split(' ')[1] || '',
          email,
          password,
        }),
      }
    ),

  refreshToken: (refreshToken: string) =>
    request<{ token: string; refreshToken: string }>(
      ENDPOINTS.REFRESH_TOKEN,
      {
        method: 'POST',
        body: JSON.stringify({ refreshToken, expiresInMins: 60 }),
      }
    ),
};

// ─── Dummy Course Data ──────────────────────────────────────────────────────
const DUMMY_INSTRUCTORS = [
  {
    login: { uuid: '1', username: 'john_doe' },
    name: { first: 'John', last: 'Doe' },
    email: 'john.doe@university.edu',
    picture: { large: 'https://i.pravatar.cc/300?img=12', medium: 'https://i.pravatar.cc/150?img=12', thumbnail: 'https://i.pravatar.cc/50?img=12' }
  },
  {
    login: { uuid: '2', username: 'sarah_smith' },
    name: { first: 'Sarah', last: 'Smith' },
    email: 'sarah.smith@university.edu',
    picture: { large: 'https://i.pravatar.cc/300?img=5', medium: 'https://i.pravatar.cc/150?img=5', thumbnail: 'https://i.pravatar.cc/50?img=5' }
  },
  {
    login: { uuid: '3', username: 'michael_chen' },
    name: { first: 'Michael', last: 'Chen' },
    email: 'michael.chen@university.edu',
    picture: { large: 'https://i.pravatar.cc/300?img=33', medium: 'https://i.pravatar.cc/150?img=33', thumbnail: 'https://i.pravatar.cc/50?img=33' }
  },
  {
    login: { uuid: '4', username: 'emily_johnson' },
    name: { first: 'Emily', last: 'Johnson' },
    email: 'emily.johnson@university.edu',
    picture: { large: 'https://i.pravatar.cc/300?img=9', medium: 'https://i.pravatar.cc/150?img=9', thumbnail: 'https://i.pravatar.cc/50?img=9' }
  },
  {
    login: { uuid: '5', username: 'david_williams' },
    name: { first: 'David', last: 'Williams' },
    email: 'david.williams@university.edu',
    picture: { large: 'https://i.pravatar.cc/300?img=15', medium: 'https://i.pravatar.cc/150?img=15', thumbnail: 'https://i.pravatar.cc/50?img=15' }
  },
  {
    login: { uuid: '6', username: 'lisa_brown' },
    name: { first: 'Lisa', last: 'Brown' },
    email: 'lisa.brown@university.edu',
    picture: { large: 'https://i.pravatar.cc/300?img=20', medium: 'https://i.pravatar.cc/150?img=20', thumbnail: 'https://i.pravatar.cc/50?img=20' }
  },
  {
    login: { uuid: '7', username: 'robert_garcia' },
    name: { first: 'Robert', last: 'Garcia' },
    email: 'robert.garcia@university.edu',
    picture: { large: 'https://i.pravatar.cc/300?img=52', medium: 'https://i.pravatar.cc/150?img=52', thumbnail: 'https://i.pravatar.cc/50?img=52' }
  },
  {
    login: { uuid: '8', username: 'jennifer_martinez' },
    name: { first: 'Jennifer', last: 'Martinez' },
    email: 'jennifer.martinez@university.edu',
    picture: { large: 'https://i.pravatar.cc/300?img=47', medium: 'https://i.pravatar.cc/150?img=47', thumbnail: 'https://i.pravatar.cc/50?img=47' }
  },
  {
    login: { uuid: '9', username: 'james_anderson' },
    name: { first: 'James', last: 'Anderson' },
    email: 'james.anderson@university.edu',
    picture: { large: 'https://i.pravatar.cc/300?img=68', medium: 'https://i.pravatar.cc/150?img=68', thumbnail: 'https://i.pravatar.cc/50?img=68' }
  },
  {
    login: { uuid: '10', username: 'maria_rodriguez' },
    name: { first: 'Maria', last: 'Rodriguez' },
    email: 'maria.rodriguez@university.edu',
    picture: { large: 'https://i.pravatar.cc/300?img=44', medium: 'https://i.pravatar.cc/150?img=44', thumbnail: 'https://i.pravatar.cc/50?img=44' }
  }
];

const DUMMY_COURSES = [
  {
    id: 1,
    title: 'Introduction to Computer Science',
    description: 'Learn the fundamentals of computer science including algorithms, data structures, and programming concepts. Perfect for beginners starting their journey in tech.',
    thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400',
    price: 49.99,
    category: 'Computer Science',
    rating: 4.8,
    images: ['https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800']
  },
  {
    id: 2,
    title: 'Web Development Bootcamp',
    description: 'Master HTML, CSS, JavaScript, React, Node.js, and MongoDB. Build real-world projects and become a full-stack web developer.',
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400',
    price: 89.99,
    category: 'Web Development',
    rating: 4.9,
    images: ['https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800']
  },
  {
    id: 3,
    title: 'Data Science with Python',
    description: 'Explore data analysis, visualization, and machine learning using Python, Pandas, NumPy, and Scikit-learn. Hands-on projects included.',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400',
    price: 79.99,
    category: 'Data Science',
    rating: 4.7,
    images: ['https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800']
  },
  {
    id: 4,
    title: 'Mobile App Development with React Native',
    description: 'Build cross-platform mobile applications for iOS and Android using React Native. Learn navigation, state management, and API integration.',
    thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400',
    price: 69.99,
    category: 'Mobile Development',
    rating: 4.6,
    images: ['https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800']
  },
  {
    id: 5,
    title: 'Machine Learning A-Z',
    description: 'Comprehensive course covering supervised and unsupervised learning, neural networks, and deep learning. Includes Python and R implementations.',
    thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400',
    price: 94.99,
    category: 'Machine Learning',
    rating: 4.9,
    images: ['https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800']
  },
  {
    id: 6,
    title: 'Digital Marketing Masterclass',
    description: 'Learn SEO, social media marketing, email marketing, and Google Analytics. Create effective marketing campaigns that drive results.',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400',
    price: 59.99,
    category: 'Marketing',
    rating: 4.5,
    images: ['https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800']
  },
  {
    id: 7,
    title: 'UI/UX Design Fundamentals',
    description: 'Master user interface and user experience design principles. Learn Figma, Adobe XD, and create stunning designs for web and mobile.',
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400',
    price: 64.99,
    category: 'Design',
    rating: 4.8,
    images: ['https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800']
  },
  {
    id: 8,
    title: 'Cloud Computing with AWS',
    description: 'Learn Amazon Web Services from scratch. Cover EC2, S3, Lambda, RDS, and prepare for AWS certification exams.',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400',
    price: 84.99,
    category: 'Cloud Computing',
    rating: 4.7,
    images: ['https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800']
  },
  {
    id: 9,
    title: 'Cybersecurity Essentials',
    description: 'Understand network security, ethical hacking, cryptography, and security best practices. Protect systems from cyber threats.',
    thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400',
    price: 74.99,
    category: 'Cybersecurity',
    rating: 4.6,
    images: ['https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800']
  },
  {
    id: 10,
    title: 'Blockchain and Cryptocurrency',
    description: 'Explore blockchain technology, smart contracts, and cryptocurrency. Learn Solidity and build decentralized applications.',
    thumbnail: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400',
    price: 89.99,
    category: 'Blockchain',
    rating: 4.5,
    images: ['https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800']
  },
  {
    id: 11,
    title: 'Business Analytics and Intelligence',
    description: 'Master data-driven decision making with Excel, Tableau, and Power BI. Learn to create insightful dashboards and reports.',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400',
    price: 69.99,
    category: 'Business',
    rating: 4.7,
    images: ['https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800']
  },
  {
    id: 12,
    title: 'iOS Development with Swift',
    description: 'Build native iOS applications using Swift and SwiftUI. Learn Xcode, UIKit, and publish apps to the App Store.',
    thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400',
    price: 79.99,
    category: 'Mobile Development',
    rating: 4.8,
    images: ['https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800']
  },
  {
    id: 13,
    title: 'Android Development with Kotlin',
    description: 'Create powerful Android apps using Kotlin. Cover Jetpack Compose, MVVM architecture, and Google Play deployment.',
    thumbnail: 'https://images.unsplash.com/photo-1607252650355-f7fd0460ccdb?w=400',
    price: 79.99,
    category: 'Mobile Development',
    rating: 4.7,
    images: ['https://images.unsplash.com/photo-1607252650355-f7fd0460ccdb?w=800']
  },
  {
    id: 14,
    title: 'DevOps Engineering Complete Course',
    description: 'Learn Docker, Kubernetes, Jenkins, Git, and CI/CD pipelines. Automate deployment and infrastructure management.',
    thumbnail: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=400',
    price: 94.99,
    category: 'DevOps',
    rating: 4.9,
    images: ['https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800']
  },
  {
    id: 15,
    title: 'Game Development with Unity',
    description: 'Create 2D and 3D games using Unity and C#. Learn game physics, animations, and publish to multiple platforms.',
    thumbnail: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=400',
    price: 84.99,
    category: 'Game Development',
    rating: 4.6,
    images: ['https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=800']
  },
  {
    id: 16,
    title: 'Artificial Intelligence Fundamentals',
    description: 'Introduction to AI concepts, neural networks, natural language processing, and computer vision. Practical Python projects.',
    thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400',
    price: 99.99,
    category: 'Artificial Intelligence',
    rating: 4.8,
    images: ['https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800']
  },
  {
    id: 17,
    title: 'SQL and Database Design',
    description: 'Master SQL queries, database design, normalization, and optimization. Work with MySQL, PostgreSQL, and SQL Server.',
    thumbnail: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=400',
    price: 54.99,
    category: 'Database',
    rating: 4.7,
    images: ['https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800']
  },
  {
    id: 18,
    title: 'Python Programming for Beginners',
    description: 'Start your programming journey with Python. Learn syntax, data structures, OOP, and build practical projects.',
    thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400',
    price: 44.99,
    category: 'Programming',
    rating: 4.9,
    images: ['https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800']
  },
  {
    id: 19,
    title: 'JavaScript Advanced Concepts',
    description: 'Deep dive into closures, prototypes, async programming, and modern ES6+ features. Become a JavaScript expert.',
    thumbnail: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=400',
    price: 69.99,
    category: 'Programming',
    rating: 4.8,
    images: ['https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=800']
  },
  {
    id: 20,
    title: 'Project Management Professional',
    description: 'Learn Agile, Scrum, and traditional project management methodologies. Prepare for PMP certification.',
    thumbnail: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400',
    price: 74.99,
    category: 'Business',
    rating: 4.6,
    images: ['https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800']
  },
  {
    id: 21,
    title: 'Graphic Design Masterclass',
    description: 'Master Adobe Photoshop, Illustrator, and InDesign. Create logos, branding materials, and stunning visual designs.',
    thumbnail: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=400',
    price: 64.99,
    category: 'Design',
    rating: 4.7,
    images: ['https://images.unsplash.com/photo-1626785774573-4b799315345d?w=800']
  },
  {
    id: 22,
    title: 'Excel for Data Analysis',
    description: 'Advanced Excel techniques including pivot tables, VLOOKUP, macros, and data visualization for business analytics.',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400',
    price: 49.99,
    category: 'Business',
    rating: 4.5,
    images: ['https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800']
  },
  {
    id: 23,
    title: 'Content Writing and Copywriting',
    description: 'Learn to write compelling content for blogs, websites, and marketing. Master SEO writing and storytelling techniques.',
    thumbnail: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=400',
    price: 39.99,
    category: 'Writing',
    rating: 4.6,
    images: ['https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800']
  },
  {
    id: 24,
    title: 'Video Editing with Adobe Premiere',
    description: 'Professional video editing techniques using Adobe Premiere Pro. Learn color grading, effects, and audio editing.',
    thumbnail: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400',
    price: 69.99,
    category: 'Video Production',
    rating: 4.8,
    images: ['https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800']
  },
  {
    id: 25,
    title: 'Photography Masterclass',
    description: 'Learn camera settings, composition, lighting, and post-processing. Capture stunning photos like a professional.',
    thumbnail: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=400',
    price: 59.99,
    category: 'Photography',
    rating: 4.7,
    images: ['https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800']
  },
  {
    id: 26,
    title: 'Financial Accounting Fundamentals',
    description: 'Understand accounting principles, financial statements, and bookkeeping. Essential for business owners and finance professionals.',
    thumbnail: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400',
    price: 64.99,
    category: 'Finance',
    rating: 4.6,
    images: ['https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800']
  },
  {
    id: 27,
    title: 'Public Speaking and Presentation',
    description: 'Overcome stage fright and deliver powerful presentations. Learn body language, voice modulation, and storytelling.',
    thumbnail: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=400',
    price: 44.99,
    category: 'Personal Development',
    rating: 4.8,
    images: ['https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800']
  },
  {
    id: 28,
    title: 'Ethical Hacking and Penetration Testing',
    description: 'Learn to think like a hacker to protect systems. Cover network scanning, vulnerability assessment, and exploitation.',
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400',
    price: 89.99,
    category: 'Cybersecurity',
    rating: 4.9,
    images: ['https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800']
  },
  {
    id: 29,
    title: 'Music Production with Ableton Live',
    description: 'Create professional music tracks using Ableton Live. Learn mixing, mastering, and sound design techniques.',
    thumbnail: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400',
    price: 74.99,
    category: 'Music',
    rating: 4.7,
    images: ['https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800']
  },
  {
    id: 30,
    title: 'Entrepreneurship and Startup Essentials',
    description: 'Learn how to start and grow a successful business. Cover business planning, funding, marketing, and scaling strategies.',
    thumbnail: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400',
    price: 79.99,
    category: 'Business',
    rating: 4.8,
    images: ['https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800']
  }
];

// ─── Courses / Products Endpoints ────────────────────────────────────────────
export const coursesApi = {
  getProducts: async (limit = 30, skip = 0): Promise<{ products: unknown[]; total: number }> => {
    // Simulate API delay
    await sleep(500);
    const products = DUMMY_COURSES.slice(skip, skip + limit);
    return {
      products,
      total: DUMMY_COURSES.length
    };
  },

  searchProducts: async (query: string): Promise<{ products: unknown[] }> => {
    // Simulate API delay
    await sleep(300);
    const lowerQuery = query.toLowerCase();
    const filtered = DUMMY_COURSES.filter(course => 
      course.title.toLowerCase().includes(lowerQuery) ||
      course.description.toLowerCase().includes(lowerQuery) ||
      course.category.toLowerCase().includes(lowerQuery)
    );
    return { products: filtered };
  },
};

// ─── Instructors ─────────────────────────────────────────────────────────────
export const instructorsApi = {
  getInstructors: async (): Promise<{ results: unknown[] }> => {
    // Simulate API delay
    await sleep(400);
    return { results: DUMMY_INSTRUCTORS };
  },
};
