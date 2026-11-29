type CourseWithInstructors = {
    attributes?: {
        instructors?: {
            data?: Array<{
                attributes?: {
                    firstName?: string | null;
                    lastName?: string | null;
                } | null;
            }> | null;
        } | null;
    } | null;
};

export function isFacultyFilter(key: string) {
    return /faculty|instructors?/i.test(key);
}

export function matchesFacultyFilter(course: CourseWithInstructors, value: unknown) {
    const selectedNames = (Array.isArray(value) ? value : [value])
        .map((name) => String(name).trim().toLowerCase());
    const instructors = course.attributes?.instructors?.data ?? [];

    return instructors.some((instructor) => {
        const firstName = instructor.attributes?.firstName?.trim() ?? '';
        const lastName = instructor.attributes?.lastName?.trim() ?? '';
        const names = [
            [firstName, lastName].filter(Boolean).join(' '),
            [firstName, lastName.split(',')[0].trim()].filter(Boolean).join(' '),
        ].map((name) => name.toLowerCase());

        return names.some((name) => selectedNames.includes(name));
    });
}
