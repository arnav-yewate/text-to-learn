const API_BASE_URL = import.meta.env.VITE_API_URL;

export async function checkHealth() 
{
  const res = await fetch(`${API_BASE_URL}/api/health`);
    if (!res.ok) 
    {
      throw new Error(`Health check failed: ${res.status}`);
    }
  return res.json();
}

export async function checkPrivate(token) {
    const res = await fetch(`${API_BASE_URL}/api/private`,{
        headers: {
          // need to include this in order to make it a authorized token
            Authorization: `Bearer ${token}`
        }
    });

    if(!res.ok)
    {
        throw new Error(`Request failed : ${res.status}`);
    }
    return res.json();
}

export async function generate(userInput,token) {

   const res = await fetch(`${API_BASE_URL}/api/courses`,{
            method: "POST",
            headers:{
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({prompt: userInput}),
        });

  if (!res.ok) throw new Error(`Failed to generate : ${res.status}`);
  
  return res.json();
}
export async function getCourses(token, cursor = null, signal)
{
    const url = new URL(`${API_BASE_URL}/api/courses`);

    if (cursor)
    {
        url.searchParams.set("cursor", cursor);
    }

    const res = await fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`
        },
        signal
    });

    if (!res.ok)
    {
        throw new Error(`Failed to fetch courses: ${res.status}`);
    }

    return res.json();
}

export async function deleteCourse(token, courseId)
{
    const res = await fetch(`${API_BASE_URL}/api/courses/${courseId}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!res.ok)
    {
        throw new Error(`Failed to delete course: ${res.status}`);
    }
}
export async function getCourseById(token, courseId, signal)
{
    const res = await fetch(
        `${API_BASE_URL}/api/courses/${encodeURIComponent(courseId)}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            },
            signal
        }
    );

    if (res.status === 400 || res.status === 404)
    {
        return null;
    }

    if (!res.ok)
    {
        throw new Error(`Failed to fetch course: ${res.status}`);
    }

    const { course } = await res.json();

    return course;
}

function lessonUrl(courseId, lessonId)
{
    return `${API_BASE_URL}/api/courses/${encodeURIComponent(courseId)}/lessons/${encodeURIComponent(lessonId)}`;
}


export async function getLesson(token, courseId, lessonId, signal)
{
    const res = await fetch(lessonUrl(courseId, lessonId), {
        headers: {
            Authorization: `Bearer ${token}`
        },
        signal
    });

    if (!res.ok)
    {
        throw new Error("Unable to load lesson.");
    }

    const { lesson } = await res.json();

    return lesson;
}


export async function updateLessonCompletion(
    token,
    courseId,
    lessonId,
    completed
)
{
    const res = await fetch(
        `${lessonUrl(courseId, lessonId)}/completion`,
        {
            method: "PATCH",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ completed })
        }
    );

    if (!res.ok)
    {
        throw new Error("Unable to save progress.");
    }

    return res.json();
}