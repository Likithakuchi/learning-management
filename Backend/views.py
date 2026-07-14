from rest_framework import serializers, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .db import Student, Instructor, Course, Enrollment, Assignment

# --- SERIALIZERS ---

class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = '__all__'

class InstructorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Instructor
        fields = '__all__'

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = '__all__'

class EnrollmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enrollment
        fields = '__all__'

class AssignmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Assignment
        fields = '__all__'


# --- HELPERS ---

def get_next_id(model, pk_field, start_id):
    """
    Helper function to get the next custom primary key ID.
    If database is empty, returns start_id.
    """
    try:
        max_item = model.objects.latest(pk_field)
        return getattr(max_item, pk_field) + 1
    except model.DoesNotExist:
        return start_id


# --- STUDENT VIEWS ---

@api_view(['POST'])
def student_add(request):
    data = request.data.copy()
    if 'student_id' not in data or not data['student_id']:
        data['student_id'] = get_next_id(Student, 'student_id', 101)
    serializer = StudentSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def student_list(request):
    students = Student.objects.all()
    serializer = StudentSerializer(students, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['PUT'])
def student_update(request, id):
    try:
        student = Student.objects.get(student_id=id)
    except Student.DoesNotExist:
        return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = StudentSerializer(student, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def student_delete(request, id):
    try:
        student = Student.objects.get(student_id=id)
    except Student.DoesNotExist:
        return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)
    
    student.delete()
    return Response({'message': 'Student deleted successfully'}, status=status.HTTP_200_OK)


# --- INSTRUCTOR VIEWS ---

@api_view(['POST'])
def instructor_add(request):
    data = request.data.copy()
    if 'instructor_id' not in data or not data['instructor_id']:
        data['instructor_id'] = get_next_id(Instructor, 'instructor_id', 201)
    serializer = InstructorSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def instructor_list(request):
    instructors = Instructor.objects.all()
    serializer = InstructorSerializer(instructors, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['PUT'])
def instructor_update(request, id):
    try:
        instructor = Instructor.objects.get(instructor_id=id)
    except Instructor.DoesNotExist:
        return Response({'error': 'Instructor not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = InstructorSerializer(instructor, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def instructor_delete(request, id):
    try:
        instructor = Instructor.objects.get(instructor_id=id)
    except Instructor.DoesNotExist:
        return Response({'error': 'Instructor not found'}, status=status.HTTP_404_NOT_FOUND)
    
    instructor.delete()
    return Response({'message': 'Instructor deleted successfully'}, status=status.HTTP_200_OK)


# --- COURSE VIEWS ---

@api_view(['POST'])
def course_add(request):
    data = request.data.copy()
    if 'course_id' not in data or not data['course_id']:
        data['course_id'] = get_next_id(Course, 'course_id', 301)
    serializer = CourseSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def course_list(request):
    courses = Course.objects.all()
    serializer = CourseSerializer(courses, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['PUT'])
def course_update(request, id):
    try:
        course = Course.objects.get(course_id=id)
    except Course.DoesNotExist:
        return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = CourseSerializer(course, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def course_delete(request, id):
    try:
        course = Course.objects.get(course_id=id)
    except Course.DoesNotExist:
        return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
    
    course.delete()
    return Response({'message': 'Course deleted successfully'}, status=status.HTTP_200_OK)


# --- ENROLLMENT VIEWS ---

@api_view(['POST'])
def enrollment_add(request):
    data = request.data.copy()
    if 'enrollment_id' not in data or not data['enrollment_id']:
        data['enrollment_id'] = get_next_id(Enrollment, 'enrollment_id', 401)
    serializer = EnrollmentSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def enrollment_list(request):
    enrollments = Enrollment.objects.all()
    serializer = EnrollmentSerializer(enrollments, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['PUT'])
def enrollment_update(request, id):
    try:
        enrollment = Enrollment.objects.get(enrollment_id=id)
    except Enrollment.DoesNotExist:
        return Response({'error': 'Enrollment not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = EnrollmentSerializer(enrollment, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def enrollment_delete(request, id):
    try:
        enrollment = Enrollment.objects.get(enrollment_id=id)
    except Enrollment.DoesNotExist:
        return Response({'error': 'Enrollment not found'}, status=status.HTTP_404_NOT_FOUND)
    
    enrollment.delete()
    return Response({'message': 'Enrollment deleted successfully'}, status=status.HTTP_200_OK)


# --- ASSIGNMENT VIEWS ---

@api_view(['POST'])
def assignment_add(request):
    data = request.data.copy()
    if 'assignment_id' not in data or not data['assignment_id']:
        data['assignment_id'] = get_next_id(Assignment, 'assignment_id', 501)
    serializer = AssignmentSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def assignment_list(request):
    assignments = Assignment.objects.all()
    serializer = AssignmentSerializer(assignments, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['PUT'])
def assignment_update(request, id):
    try:
        assignment = Assignment.objects.get(assignment_id=id)
    except Assignment.DoesNotExist:
        return Response({'error': 'Assignment not found'}, status=status.HTTP_404_NOT_FOUND)
    
    serializer = AssignmentSerializer(assignment, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def assignment_delete(request, id):
    try:
        assignment = Assignment.objects.get(assignment_id=id)
    except Assignment.DoesNotExist:
        return Response({'error': 'Assignment not found'}, status=status.HTTP_404_NOT_FOUND)
    
    assignment.delete()
    return Response({'message': 'Assignment deleted successfully'}, status=status.HTTP_200_OK)
