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