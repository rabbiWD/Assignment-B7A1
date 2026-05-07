# `any` বনাম `unknown`: TypeScript-এ Type Safety এবং Type Narrowing

## ভূমিকা (Introduction)

TypeScript ব্যবহার করার মূল উদ্দেশ্য হলো কোডকে **type-safe** করা — অর্থাৎ, runtime-এ যে ধরনের ভুল হয়, সেগুলো compile-time-এ ধরে ফেলা। কিন্তু অনেক সময় আমরা এমন data-র সম্মুখীন হই যার type আগে থেকে জানা সম্ভব নয়, যেমন: একটি external API-এর response, user input, বা একটি dynamic configuration file।

এই ধরনের পরিস্থিতিতে developers প্রায়ই `any` type ব্যবহার করেন। কিন্তু `any` ব্যবহার করা TypeScript-এর type system-কে সম্পূর্ণ বাইপাস করে — এটি একটি **type safety hole** তৈরি করে। এর বিপরীতে, `unknown` type হলো একটি নিরাপদ বিকল্প যা আপনাকে flexibility দেওয়ার সাথে সাথে type-safety-ও নিশ্চিত করে।

এই ব্লগে আমরা আলোচনা করবো:
- কেন `any` একটি বিপজ্জনক "type safety hole"
- কেন `unknown` একটি নিরাপদ বিকল্প
- **Type Narrowing** কী এবং কীভাবে এটি কাজ করে

---

## `any`: The Type Safety Hole

`any` type মানে হলো TypeScript compiler-কে বলা: *"এই variable-এর type নিয়ে তুমি কোনো চিন্তা করো না।"* এর ফলে TypeScript সেই variable-এর উপর কোনো type checking করে না।

```typescript
let userInput: any = getUserData();

userInput.toUpperCase();       
userInput.toFixed(2);          
userInput.nonExistentMethod(); 
```

উপরের কোডে `any` ব্যবহারের কারণে TypeScript কোনো warning দেয় না। কিন্তু `getUserData()` যদি একটি object বা `null` return করে, তাহলে runtime-এ **TypeError** crash হবে।

### `any`-এর আসল বিপদ: Type Propagation

`any`-এর সবচেয়ে ভয়ঙ্কর দিক হলো এটি ছড়িয়ে পড়ে (propagate করে):

```typescript
function processData(data: any) {
  const result = data.value * 2;
  return result; 
}

const output = processData({ value: "hello" });
```

`any` একবার ব্যবহার শুরু হলে, সেই data থেকে তৈরি সমস্ত variable-ও `any` হয়ে যায়। এভাবে পুরো codebase-এ type safety হারিয়ে যেতে পারে।

---

## `unknown`: The Safe Alternative

`unknown` হলো `any`-এর type-safe সংস্করণ। এটিও যেকোনো ধরনের value গ্রহণ করতে পারে, কিন্তু পার্থক্য হলো: **`unknown` type-এর variable-এ কোনো operation করার আগে আপনাকে অবশ্যই তার type নিশ্চিত করতে হবে।**

```typescript
let userInput: unknown = getUserData();


userInput.toUpperCase(); 


if (typeof userInput === "string") {
  userInput.toUpperCase(); 
}
```

`unknown` আপনাকে বাধ্য করে data-র সাথে কাজ করার আগে তার ধরন যাচাই করতে। এটিই হলো **Type Narrowing**।

---

## Type Narrowing: অজানাকে জানা

**Type Narrowing** হলো সেই প্রক্রিয়া যেখানে TypeScript runtime checks-এর মাধ্যমে একটি broader type (যেমন `unknown` বা `string | number`) কে একটি নির্দিষ্ট ও সংকীর্ণ type-এ পরিণত করে।

TypeScript এই checks গুলো বিশ্লেষণ করে compile-time-এ বুঝতে পারে যে code-এর একটি নির্দিষ্ট block-এ variable-এর type কী হবে।

### ১. `typeof` দিয়ে Narrowing

Primitive types (string, number, boolean) চেক করার জন্য সবচেয়ে সাধারণ পদ্ধতি:

```typescript
function formatValue(value: unknown): string {
  if (typeof value === "string") {
    return value.toUpperCase();
  }

  if (typeof value === "number") {
    return value.toFixed(2);
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return "Unknown type";
}

const result1 = formatValue("hello");   
const result2 = formatValue(3.14159);   
const result3 = formatValue(true);     
```

### ২. `instanceof` দিয়ে Narrowing

Object-এর class বা constructor চেক করতে:

```typescript
function processError(error: unknown): string {
  if (error instanceof Error) {
    return `Error occurred: ${error.message}`;
  }

  if (error instanceof TypeError) {
    return `Type Error: ${error.message}`;
  }

  return "An unknown error occurred";
}

try {
  JSON.parse("invalid json");
} catch (err) {
  const message = processError(err); 
}
```

### ৩. Custom Type Guard দিয়ে Narrowing

জটিল object structure চেক করতে custom type guard function লেখা যায়:

```typescript
interface User {
  id: number;
  name: string;
  email: string;
}

// Custom Type Guard function
// Return type `value is User` মানে: যদি true return করে, তাহলে TypeScript
// নিশ্চিত হয় যে value হলো User type
function isUser(value: unknown): value is User {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    "name" in value &&
    "email" in value &&
    typeof (value as User).id === "number" &&
    typeof (value as User).name === "string" &&
    typeof (value as User).email === "string"
  );
}

function greetUser(data: unknown): string {
  if (isUser(data)) {
    return `Hello, ${data.name}! Your ID is ${data.id}.`;
  }
  return "Invalid user data received.";
}

const apiResponse: unknown = { id: 1, name: "Rahim", email: "rahim@example.com" };
const greeting = greetUser(apiResponse); 
```

### ৪. Discriminated Union দিয়ে Narrowing

একটি shared property-র উপর ভিত্তি করে different types আলাদা করা:

```typescript
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rectangle"; width: number; height: number }
  | { kind: "triangle"; base: number; height: number };

function calculateArea(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      
      return Math.PI * shape.radius ** 2;

    case "rectangle":
     
      return shape.width * shape.height;

    case "triangle":
      
      return (shape.base * shape.height) / 2;
  }
}

const circleArea = calculateArea({ kind: "circle", radius: 5 });
const rectArea = calculateArea({ kind: "rectangle", width: 4, height: 6 });
```

---

## `any` বনাম `unknown`: পাশাপাশি তুলনা

```typescript
async function fetchUserDataUnsafe(id: number): Promise<any> {
  const response = await fetch(`/api/users/${id}`);
  const data = await response.json(); 
  return data;
}

const unsafeUser = await fetchUserDataUnsafe(1);
unsafeUser.nonExistentProperty.doSomething(); 

async function fetchUserDataSafe(id: number): Promise<User | null> {
  const response = await fetch(`/api/users/${id}`);
  const data: unknown = await response.json(); 

  if (isUser(data)) {
    return data; 
  }

  return null; 
}

const safeUser = await fetchUserDataSafe(1);
if (safeUser) {
  safeUser.name; 
}
```

---

## উপসংহার (Conclusion)

`any` এবং `unknown` — উভয়ই যেকোনো type-এর value গ্রহণ করতে পারে, কিন্তু তাদের মধ্যে একটি মৌলিক পার্থক্য রয়েছে:

- **`any`** TypeScript-এর type checker-কে সম্পূর্ণ নিষ্ক্রিয় করে দেয়। এটি একটি **escape hatch** যা type safety-র সমস্ত সুবিধা নষ্ট করে।
- **`unknown`** TypeScript-এর type checker-কে সক্রিয় রাখে এবং আপনাকে **Type Narrowing**-এর মাধ্যমে নিরাপদে data ব্যবহার করতে বাধ্য করে।

**Type Narrowing** হলো সেই bridge যা `unknown` type-কে কার্যকর করে তোলে। `typeof`, `instanceof`, custom type guards, এবং discriminated unions ব্যবহার করে আপনি যেকোনো অজানা data-কে নিরাপদে handle করতে পারেন।
