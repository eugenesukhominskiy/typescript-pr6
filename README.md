# Система управління навчальним процесом університету

## Опис

Проект реалізує систему управління навчальним процесом університету з використанням TypeScript та Enum.

## Структура проекту

- `university-management.ts` - основний файл з усією логікою системи

## Enum

1. **StudentStatus** - статус студента (Active, Academic_Leave, Graduated, Expelled)
2. **CourseType** - тип курсу (Mandatory, Optional, Special)
3. **Semester** - семестр навчання (First, Second)
4. **GradeValue** - оцінки (Excellent = 5, Good = 4, Satisfactory = 3, Unsatisfactory = 2)
5. **Faculty** - факультети університету (Computer_Science, Economics, Law, Engineering)

## Інтерфейси

- `Student` - інформація про студента
- `Course` - інформація про курс
- `GradeRecord` - запис про оцінку студента

## Клас UniversityManagementSystem

### Методи:

- `enrollStudent(student)` - зареєструвати нового студента
- `registerForCourse(studentId, courseId)` - зареєструвати студента на курс
- `setGrade(studentId, courseId, grade)` - виставити оцінку
- `updateStudentStatus(studentId, newStatus)` - оновити статус студента
- `getStudentsByFaculty(faculty)` - отримати студентів за факультетом
- `getStudentGrades(studentId)` - отримати оцінки студента
- `getAvailableCourses(faculty, semester)` - отримати доступні курси
- `calculateAverageGrade(studentId)` - обчислити середню оцінку
- `getTopStudentsByFaculty(faculty)` - отримати відмінників по факультету

## Встановлення

```bash
npm install
```

## Компіляція

```bash
npm run build
```

## Використання

```typescript
import { UniversityManagementSystem, StudentStatus, Faculty, Semester, CourseType, GradeValue } from './university-management';

const university = new UniversityManagementSystem();

// Додати студента
const student = university.enrollStudent({
    fullName: "Іван Петренко",
    faculty: Faculty.Computer_Science,
    year: 2,
    status: StudentStatus.Active,
    enrollmentDate: new Date("2023-09-01"),
    groupNumber: "CS-21"
});

// Додати курс
const course = university.addCourse({
    name: "Основи програмування",
    type: CourseType.Mandatory,
    credits: 6,
    semester: Semester.First,
    faculty: Faculty.Computer_Science,
    maxStudents: 30
});

// Зареєструвати студента на курс
university.registerForCourse(student.id, course.id);

// Виставити оцінку
university.setGrade(student.id, course.id, GradeValue.Excellent);

// Отримати середню оцінку
const average = university.calculateAverageGrade(student.id);
console.log(`Середня оцінка: ${average}`);
```

