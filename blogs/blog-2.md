# TypeScript Generics: Reusable এবং Strictly Typed Component তৈরির শিল্প

## ভূমিকা (Introduction)

একজন দক্ষ programmer সবসময় চান তার লেখা code যেন **reusable** হয় — অর্থাৎ, একবার লিখে বারবার ব্যবহার করা যায়। কিন্তু reusability এবং type safety প্রায়ই conflict করে।

ধরুন, আপনি একটি function লিখলেন যা একটি array-এর প্রথম element return করে। এটি `string[]`, `number[]`, বা `User[]` — যেকোনো array-এর জন্য কাজ করা উচিত। যদি `any` ব্যবহার করেন, function টি reusable হবে কিন্তু type safety থাকবে না। যদি প্রতিটি type-এর জন্য আলাদা function লেখেন, code duplicate হবে।

এই সমস্যার সমাধান হলো **Generics**।

Generics আপনাকে এমন components (functions, classes, interfaces) তৈরি করতে দেয় যা **type-এর উপর নির্ভর না করে কাজ করে**, কিন্তু ব্যবহারের সময় **নির্দিষ্ট type-এর সাথে strictly typed থাকে**।

---

## Generics ছাড়া: সমস্যাটি বোঝা

```typescript
function getFirstElementAny(arr: any[]): any {
  return arr[0];
}

const first1 = getFirstElementAny([1, 2, 3]);
first1.toUpperCase(); 


function getFirstString(arr: string[]): string {
  return arr[0];
}

function getFirstNumber(arr: number[]): number {
  return arr[0];
}

function getFirstBoolean(arr: boolean[]): boolean {
  return arr[0];
}

```

---

## Generics: সমাধান

```typescript
function getFirstElement<T>(arr: T[]): T {
  return arr[0];
}


const firstNumber = getFirstElement([1, 2, 3]);       
const firstString = getFirstElement(["a", "b", "c"]); 
const firstBool   = getFirstElement([true, false]);    


firstNumber.toFixed(2);    
firstString.toUpperCase(); 
// firstNumber.toUpperCase(); 
```

এখানে `T` হলো একটি **type parameter** — এটি একটি placeholder যা function call হওয়ার সময় real type দিয়ে replace হয়।

---

## Generic Functions: বিভিন্ন Pattern

### ১. Multiple Type Parameters

```typescript

function createPair<K, V>(key: K, value: V): [K, V] {
  return [key, value];
}

const pair1 = createPair("name", "Sadia");     
const pair2 = createPair(1, true);             
const pair3 = createPair("age", 25);           


function mapToEntries<K extends string, Y>(obj: Record<K, Y>): [K, Y][] {
  return Object.entries(obj) as [K, Y][];
}
```

### ২. Generic Function দিয়ে Array Transform

```typescript
function filterAndTransform<T, X>(
  items: T[],
  filterFn: (item: T) => boolean,
  transformFn: (item: T) => X
): X[] {
  return items.filter(filterFn).map(transformFn);
}

interface Product {
  id: number;
  name: string;
  price: number;
  inStock: boolean;
}

const products: Product[] = [
  { id: 1, name: "Laptop", price: 80000, inStock: true },
  { id: 2, name: "Mouse", price: 1500, inStock: false },
  { id: 3, name: "Keyboard", price: 3000, inStock: true },
];


const availableNames = filterAndTransform(
  products,
  (p) => p.inStock,         
  (p) => p.name             
);
// availableNames এর type: string[] — TypeScript নিজেই বুঝেছে!
// Result: ["Laptop", "Keyboard"]
```

### ৩. Generic Constraints দিয়ে Type নিয়ন্ত্রণ

Generic type-কে নির্দিষ্ট boundary-র মধ্যে সীমাবদ্ধ করতে `extends` ব্যবহার করা হয়:

```typescript
function findById<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find((item) => item.id === id);
}

interface User    { id: number; name: string; email: string }
interface Article { id: number; title: string; content: string }

const users: User[] = [
  { id: 1, name: "Habib", email: "habib@example.com" },
  { id: 2, name: "Mitu", email: "mitu@example.com" },
];

const articles: Article[] = [
  { id: 1, title: "TypeScript Generics", content: "..." },
];

const foundUser    = findById(users, 1);    
const foundArticle = findById(articles, 1); 

//  এটি error দেবে কারণ string[] এর elements-এ id নেই
// findById(["a", "b"], 1);
```

---

## Generic Interfaces এবং Types

```typescript
interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
  timestamp: Date;
}

interface User {
  id: number;
  name: string;
}

interface PaginatedList<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}


type UserResponse           = ApiResponse<User>;
type UserListResponse       = ApiResponse<PaginatedList<User>>;
type ProductListResponse    = ApiResponse<PaginatedList<{ id: number; name: string; price: number }>>;


async function fetchApi<T>(url: string): Promise<ApiResponse<T>> {
  const response = await fetch(url);
  const result = await response.json();
  return result as ApiResponse<T>;
}


async function getUser(id: number): Promise<User> {
  const response = await fetchApi<User>(`/api/users/${id}`);
  return response.data;
}

async function getUsers(): Promise<PaginatedList<User>> {
  const response = await fetchApi<PaginatedList<User>>("/api/users");
  return response.data;
}
```

---

## Generic Classes: Reusable Data Structures

```typescript
class Stack<T> {
  private items: T[] = [];

  push(item: T): void {
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  size(): number {
    return this.items.length;
  }
}


const numberStack = new Stack<number>();
numberStack.push(1);
numberStack.push(2);
numberStack.push(3);
const top = numberStack.peek(); /
// numberStack.push("hello"); 


const stringStack = new Stack<string>();
stringStack.push("TypeScript");
stringStack.push("is");
stringStack.push("awesome");
const topString = stringStack.pop(); 


interface Task {
  id: number;
  title: string;
  priority: "low" | "medium" | "high";
}

const taskStack = new Stack<Task>();
taskStack.push({ id: 1, title: "Write tests", priority: "high" });
const nextTask = taskStack.pop(); 
```

---

## Real-world Example: Generic Repository Pattern

```typescript
interface BaseEntity {
  id: number;
  createdAt: Date;
  updatedAt: Date;
}

class Repository<T extends BaseEntity> {
  private store: Map<number, T> = new Map();
  private nextId = 1;

  create(data: Omit<T, "id" | "createdAt" | "updatedAt">): T {
    const entity = {
      ...data,
      id: this.nextId++,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as T;

    this.store.set(entity.id, entity);
    return entity;
  }

  findById(id: number): T | undefined {
    return this.store.get(id);
  }

  findAll(): T[] {
    return Array.from(this.store.values());
  }

  update(id: number, data: Partial<Omit<T, "id" | "createdAt">>): T | undefined {
    const existing = this.store.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...data, updatedAt: new Date() } as T;
    this.store.set(id, updated);
    return updated;
  }

  delete(id: number): boolean {
    return this.store.delete(id);
  }
}

interface User extends BaseEntity {
  name: string;
  email: string;
}

interface Article extends BaseEntity {
  title: string;
  content: string;
  authorId: number;
}

const userRepo    = new Repository<User>();
const articleRepo = new Repository<Article>();

const newUser = userRepo.create({ name: "Farhan", email: "farhan@example.com" });

const allUsers = userRepo.findAll(); 
const found    = userRepo.findById(1); 
```

---

## উপসংহার (Conclusion)

Generics TypeScript-এর অন্যতম শক্তিশালী feature যা আপনাকে:

- **Reusable** code লিখতে দেয় — একটি implementation, যেকোনো type-এর জন্য
- **Type-safe** রাখে — `any`-এর মতো type safety sacrifice করতে হয় না
- **Self-documenting** করে — code পড়ে বোঝা যায় কোন type-এর সাথে কাজ করা হচ্ছে

**মূল নীতি:**
- `T`, `K`, `V`, `X` — এগুলো convention, নাম যেকোনো কিছু হতে পারে
- `extends` দিয়ে type parameter-কে constrain করুন যখন নির্দিষ্ট properties দরকার
- Multiple type parameters ব্যবহার করুন যখন একাধিক independent type handle করতে হয়

Generics সঠিকভাবে ব্যবহার করলে আপনার TypeScript code হবে simultaneously **flexible এবং strictly typed** — এটিই high-quality TypeScript development-এর মূল লক্ষ্য।