// problem 1

function filterEvenNumbers(numbers: number[]): number[] {
  return numbers.filter((num) => num % 2 === 0);
};

// problem 2
function reverseString(rev: string): string {
  return rev.split("").reverse().join("");
};

// Problem 3
type StringOrNumber = string | number;

function checkType(value: StringOrNumber): string {
  if (typeof value === "string") {
    return "String";
  } else {
    return "Number";
  }
};

// Problem 4
function getProperty<T, X extends keyof T>(obj: T, key: X): T[X] {
  return obj[key];
};

const user = {
  id: 1,
  name: "John Doe",
  age: 21,
};

// Problem 5
interface IBook {
  title: string;
  author: string;
  publishedYear: number;
};

function toggleReadStatus(book: IBook) {
  return {
    ...book,
    isRead: true,
  };
};


const myBook: IBook = {
  title: "TypeScript Guide",
  author: "Jane Doe",
  publishedYear: 2024,
};

// Problem 6
class Person {
  name: string;
  age: number;

  constructor(name: string, age: number) {
    this.name = name;
    this.age = age;
  }
}

class Student extends Person {
  grade: string;

  constructor(name: string, age: number, grade: string) {
    super(name, age);
    this.grade = grade;
  };

  getDetails(): string {
    return `Name: ${this.name}, Age: ${this.age}, Grade: ${this.grade}`;
  };
};
const student = new Student("Alice", 20, "A");


// Problem 7
function getIntersection(arr1: number[], arr2: number[]): number[] {
  return arr1.filter((num) => arr2.includes(num));
};






