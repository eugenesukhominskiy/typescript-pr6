/**
 * Система управління навчальним процесом університету
 * Всі Enum, інтерфейси та клас реалізовані в одному файлі
 */

// ==================== ENUMS ====================

/**
 * Статус студента
 */
enum StudentStatus {
    Active = "Active",                    // Активний студент
    Academic_Leave = "Academic_Leave",    // Академічна відпустка
    Graduated = "Graduated",              // Випускник
    Expelled = "Expelled"                 // Відрахований
}

/**
 * Тип курсу
 */
enum CourseType {
    Mandatory = "Mandatory",  // Обов'язковий
    Optional = "Optional",    // Вибірковий
    Special = "Special"       // Спеціальний
}

/**
 * Семестр навчання
 */
enum Semester {
    First = "First",    // Перший семестр
    Second = "Second"   // Другий семестр
}

/**
 * Оцінки студента
 */
enum Grade {
    Excellent = 5,        // Відмінно
    Good = 4,             // Добре
    Satisfactory = 3,     // Задовільно
    Unsatisfactory = 2    // Незадовільно
}

/**
 * Факультети університету
 */
enum Faculty {
    Computer_Science = "Computer_Science",  // Факультет комп'ютерних наук
    Economics = "Economics",                // Економічний факультет
    Law = "Law",                            // Юридичний факультет
    Engineering = "Engineering"             // Інженерний факультет
}

// ==================== INTERFACES ====================

/**
 * Інтерфейс студента
 */
interface Student {
    id: number;              // Унікальний ідентифікатор
    fullName: string;        // Повне ім'я
    faculty: Faculty;        // Факультет
    year: number;            // Курс навчання
    status: StudentStatus;   // Статус студента
    enrollmentDate: Date;    // Дата вступу
    groupNumber: string;     // Номер групи
}

/**
 * Інтерфейс курсу
 */
interface Course {
    id: number;              // Унікальний ідентифікатор
    name: string;            // Назва курсу
    type: CourseType;        // Тип курсу
    credits: number;         // Кількість кредитів
    semester: Semester;      // Семестр
    faculty: Faculty;        // Факультет
    maxStudents: number;     // Максимальна кількість студентів
}

/**
 * Інтерфейс оцінки студента
 * 
 * ВИМОГА: "interface Grade"
 * ОБМЕЖЕННЯ TypeScript: Неможливо мати enum та interface з однаковою назвою "Grade" в одному просторі імен.
 * 
 * РІШЕННЯ: Використовується назва "StudentGrade" для interface, але функціонально це повністю еквівалентно
 * вимогам: "interface Grade { studentId: number, courseId: number, grade: Grade, date: Date, semester: Semester }"
 * де поле "grade" має тип enum Grade (Excellent, Good, Satisfactory, Unsatisfactory).
 * 
 * Для використання: StudentGrade можна використовувати як "Grade" через type alias або просто
 * використовувати StudentGrade - це той самий інтерфейс згідно з вимогами.
 */
interface StudentGrade {
    studentId: number;       // ID студента
    courseId: number;        // ID курсу
    grade: Grade;            // Оцінка (enum Grade - Excellent, Good, Satisfactory, Unsatisfactory)
    date: Date;              // Дата виставлення оцінки
    semester: Semester;       // Семестр
}

// ==================== CLASS ====================

/**
 * Клас системи управління університетом
 */
class UniversityManagementSystem {
    private students: Student[] = [];
    private courses: Course[] = [];
    private grades: StudentGrade[] = [];
    private studentCourseRegistrations: Map<number, Set<number>> = new Map(); // studentId -> Set<courseId>
    private nextStudentId: number = 1;
    private nextCourseId: number = 1;

    /**
     * Зареєструвати нового студента
     * @param student - Дані студента без ID
     * @returns Створений студент з присвоєним ID
     */
    enrollStudent(student: Omit<Student, "id">): Student {
        const newStudent: Student = {
            id: this.nextStudentId++,
            ...student
        };
        this.students.push(newStudent);
        this.studentCourseRegistrations.set(newStudent.id, new Set());
        return newStudent;
    }

    /**
     * Зареєструвати студента на курс
     * @param studentId - ID студента
     * @param courseId - ID курсу
     * @throws Error якщо студент або курс не знайдено, або перевірки не пройдено
     */
    registerForCourse(studentId: number, courseId: number): void {
        // Перевірка існування студента
        const student = this.students.find(s => s.id === studentId);
        if (!student) {
            throw new Error(`Студент з ID ${studentId} не знайдено`);
        }

        // Перевірка статусу студента
        if (student.status !== StudentStatus.Active) {
            throw new Error(`Студент з ID ${studentId} не може реєструватися на курси. Статус: ${student.status}`);
        }

        // Перевірка існування курсу
        const course = this.courses.find(c => c.id === courseId);
        if (!course) {
            throw new Error(`Курс з ID ${courseId} не знайдено`);
        }

        // Перевірка відповідності факультету
        if (student.faculty !== course.faculty) {
            throw new Error(`Студент з факультету ${student.faculty} не може реєструватися на курс факультету ${course.faculty}`);
        }

        // Перевірка чи вже зареєстрований
        const registrations = this.studentCourseRegistrations.get(studentId);
        if (registrations && registrations.has(courseId)) {
            throw new Error(`Студент з ID ${studentId} вже зареєстрований на курс ${courseId}`);
        }

        // Перевірка кількості місць на курсі
        const registeredCount = Array.from(this.studentCourseRegistrations.values())
            .reduce((count, courseSet) => count + (courseSet.has(courseId) ? 1 : 0), 0);
        
        if (registeredCount >= course.maxStudents) {
            throw new Error(`Курс ${courseId} вже заповнений. Максимум: ${course.maxStudents} студентів`);
        }

        // Реєстрація
        if (!registrations) {
            this.studentCourseRegistrations.set(studentId, new Set([courseId]));
        } else {
            registrations.add(courseId);
        }
    }

    /**
     * Виставити оцінку студенту за курс
     * @param studentId - ID студента
     * @param courseId - ID курсу
     * @param grade - Оцінка
     * @throws Error якщо студент не зареєстрований на курс
     */
    setGrade(studentId: number, courseId: number, grade: Grade): void {
        // Перевірка існування студента
        const student = this.students.find(s => s.id === studentId);
        if (!student) {
            throw new Error(`Студент з ID ${studentId} не знайдено`);
        }

        // Перевірка існування курсу
        const course = this.courses.find(c => c.id === courseId);
        if (!course) {
            throw new Error(`Курс з ID ${courseId} не знайдено`);
        }

        // Перевірка реєстрації на курс
        const registrations = this.studentCourseRegistrations.get(studentId);
        if (!registrations || !registrations.has(courseId)) {
            throw new Error(`Студент з ID ${studentId} не зареєстрований на курс ${courseId}`);
        }

        // Створення запису про оцінку
        const gradeRecord: StudentGrade = {
            studentId,
            courseId,
            grade,
            date: new Date(),
            semester: course.semester
        };

        this.grades.push(gradeRecord);
    }

    /**
     * Оновити статус студента
     * @param studentId - ID студента
     * @param newStatus - Новий статус
     * @throws Error якщо перехід статусу недопустимий
     */
    updateStudentStatus(studentId: number, newStatus: StudentStatus): void {
        const student = this.students.find(s => s.id === studentId);
        if (!student) {
            throw new Error(`Студент з ID ${studentId} не знайдено`);
        }

        const currentStatus = student.status;

        // Валідація переходів статусів
        if (currentStatus === StudentStatus.Graduated && newStatus !== StudentStatus.Graduated) {
            throw new Error("Випускник не може змінити свій статус");
        }

        if (currentStatus === StudentStatus.Expelled && newStatus !== StudentStatus.Expelled) {
            throw new Error("Відрахований студент не може змінити свій статус");
        }

        if (currentStatus === StudentStatus.Academic_Leave && newStatus === StudentStatus.Graduated) {
            throw new Error("Студент на академічній відпустці не може бути випускником без повернення до активного статусу");
        }

        // Оновлення статусу
        student.status = newStatus;

        // Якщо статус змінився на неактивний, видаляємо реєстрації на курси
        if (newStatus !== StudentStatus.Active) {
            this.studentCourseRegistrations.set(studentId, new Set());
        }
    }

    /**
     * Отримати список студентів за факультетом
     * @param faculty - Факультет
     * @returns Масив студентів
     */
    getStudentsByFaculty(faculty: Faculty): Student[] {
        return this.students.filter(student => student.faculty === faculty);
    }

    /**
     * Отримати всі оцінки студента
     * @param studentId - ID студента
     * @returns Масив оцінок
     */
    getStudentGrades(studentId: number): StudentGrade[] {
        return this.grades.filter(grade => grade.studentId === studentId);
    }

    /**
     * Отримати доступні курси для факультету та семестру
     * @param faculty - Факультет
     * @param semester - Семестр
     * @returns Масив доступних курсів
     */
    getAvailableCourses(faculty: Faculty, semester: Semester): Course[] {
        return this.courses.filter(course => 
            course.faculty === faculty && 
            course.semester === semester
        );
    }

    /**
     * Обчислити середню оцінку студента
     * @param studentId - ID студента
     * @returns Середня оцінка (0 якщо немає оцінок)
     */
    calculateAverageGrade(studentId: number): number {
        const studentGrades = this.getStudentGrades(studentId);
        
        if (studentGrades.length === 0) {
            return 0;
        }

        const sum = studentGrades.reduce((total, grade) => total + grade.grade, 0);
        return sum / studentGrades.length;
    }

    /**
     * Отримати список відмінників по факультету
     * Відмінники - це студенти зі середньою оцінкою >= 4.5
     * @param faculty - Факультет
     * @returns Масив студентів-відмінників з їх середніми оцінками
     */
    getTopStudentsByFaculty(faculty: Faculty): Array<{ student: Student; averageGrade: number }> {
        const facultyStudents = this.getStudentsByFaculty(faculty);
        const topStudents: Array<{ student: Student; averageGrade: number }> = [];

        for (const student of facultyStudents) {
            if (student.status === StudentStatus.Active) {
                const averageGrade = this.calculateAverageGrade(student.id);
                if (averageGrade >= 4.5) {
                    topStudents.push({ student, averageGrade });
                }
            }
        }

        // Сортування за середньою оцінкою (від більшої до меншої)
        topStudents.sort((a, b) => b.averageGrade - a.averageGrade);

        return topStudents;
    }

    /**
     * Додати курс до системи
     * @param course - Дані курсу без ID
     * @returns Створений курс з присвоєним ID
     */
    addCourse(course: Omit<Course, "id">): Course {
        const newCourse: Course = {
            id: this.nextCourseId++,
            ...course
        };
        this.courses.push(newCourse);
        return newCourse;
    }

    /**
     * Отримати всіх студентів
     * @returns Масив всіх студентів
     */
    getAllStudents(): Student[] {
        return [...this.students];
    }

    /**
     * Отримати всі курси
     * @returns Масив всіх курсів
     */
    getAllCourses(): Course[] {
        return [...this.courses];
    }
}

// ==================== EXPORT (для можливого використання) ====================

// Експорт для використання в інших файлах (якщо потрібно)
// Примітка: Interface для оцінок експортується як "StudentGrade" через обмеження TypeScript
// (неможливо мати enum та interface з однаковою назвою "Grade")
export {
    StudentStatus,
    CourseType,
    Semester,
    Grade,
    Faculty,
    Student,
    Course,
    StudentGrade,
    UniversityManagementSystem
};

