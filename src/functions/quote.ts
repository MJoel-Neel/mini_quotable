
interface QuoteApiBaseInterface {
    apiName: string;
    baseUrl: string;
}
interface Endpoints {
    random: string;
    tags: string;
    author: string;
    allAuthors: string;
    allTags: string;
}

interface QuoteApiWithEndpoints extends QuoteApiBaseInterface {
    endpoints: Endpoints;
    random?: never;
}

interface QuoteApiWithJustRandom extends QuoteApiBaseInterface {
    endpoints?: never;
    random: string;
}
type QuoteApiScheme = QuoteApiWithJustRandom | QuoteApiWithEndpoints;
interface DataScheme {
    content: string;
    author: string;
    tags: string[];
}


const suffleData = (TableLength: number): number => {
    return Math.floor(Math.random() * TableLength)
}

const prepareIndex = (value: number, maxValue: number): number => {
    return (value + maxValue) % maxValue
}
const QUOTE_API: QuoteApiScheme[] = [
    {
        apiName: 'QuoteSlate',
        baseUrl: 'https://quoteslate.vercel.app',
        endpoints: {
            random: '/api/quotes/random?count=1',
            tags: '/api/quotes/random?tags',
            author: '/api/quotes/random?authors',
            allAuthors: '/api/authors',
            allTags: '/api/tags',
        }
    },
    {
        apiName: 'quotable',
        baseUrl: 'https://api.quotable.io',
        endpoints: {
            random: '/quotes/random',
            tags: '/quotes?tags',
            author: '/quotes?author',
            allAuthors: '/authors?sortBy=name',
            allTags: '/tags',
        }
    },

    {
        apiName: 'allinoneapi',
        baseUrl: 'https://allinoneapi.vercel.app',
        random: '/quotes'
    },
    {
        apiName: 'dummyjson',
        baseUrl: 'https://dummyjson.com',
        random: '/quotes/random',
    }
]


export function getHowManyApi() {
    const apiAvailable : number = QUOTE_API.length;
    const apiWithEndpoint : number = QUOTE_API.filter(Q => Q.endpoints).length;
    const apiDetails = QUOTE_API.map((Q, i) => {
        return {
            name : Q.apiName,
            index: i,
            hasEndpoint: Q.endpoints !== undefined,
        }
    });

    return {
        apiAvailable,
        apiWithEndpoint,
        apiDetails,
    }
}


export async function fetchRandomQuote(attempt: number) {
    try {
        const index = prepareIndex(attempt, QUOTE_API.length)
        const apiInfo = QUOTE_API[index]
        if (!apiInfo) return;

        let apiWithEndpoint: boolean = false;
        if (apiInfo.endpoints && apiInfo.endpoints.random) apiWithEndpoint = true;
        if (apiInfo.random) apiWithEndpoint = false;
        let url: string = apiInfo.baseUrl;
        switch (apiWithEndpoint) {
            case true:
                url += apiInfo.endpoints?.random ?? '';
                break;
            case false:
                url += apiInfo.random ?? '';
                break;
            default:
                url = 'https://dummyjson.com/quotes/random';
                break;
        }

        const response = await fetch(url)
        if (!response.ok) {
            let errorMessage = response.statusText
            try {
                const errorBody = await response.json()
                errorMessage = errorBody.message || errorMessage
            } catch { }
            throw new Error(JSON.stringify({ code: response.status, message: errorMessage }));

        }
        let data: DataScheme;

        switch (apiInfo.apiName) {
            case 'quotable':
                data = await response.json().then(D => {
                    const rawData = D[0]
                    return {
                        content: rawData.content,
                        author: rawData.author,
                        tags: rawData.tags,
                        howManyApi: QUOTE_API.length
                    }
                })
                break;

            case 'QuoteSlate':
                data = await response.json().then(rawData => {
                    return {
                        content: rawData.quote,
                        author: rawData.author,
                        tags: rawData.tags,
                        howManyApi: QUOTE_API.length
                    }
                })
                break;

            case 'allinoneapi':
                data = await response.json().then(D => {
                    const index = suffleData(D.length)
                    const rawData = D[index]
                    return {
                        content: rawData.text,
                        author: rawData.author,
                        tags: rawData.category,
                        howManyApi: QUOTE_API.length
                    }
                })
                break;


            case 'dummyjson':
                data = await response.json().then(rawData => {
                    return {
                        content: rawData.quote,
                        author: rawData.a,
                        tags: [],
                        howManyApi: QUOTE_API.length
                    }
                })
                break;

            default:
                data = await response.json()
                break;
        }

        if (!data) return;
        return {
            data, isError: false, error: ''
        }

    } catch (e) {
        const error = e instanceof Error ? e.message : 'An error occured'
        return {
            data: null, isError: true,
            error
        }
    }
}

export async function fetchQuoteByTag(tag: string, attempt: number) {
    const index = prepareIndex(attempt, getHowManyApi().apiWithEndpoint)
    const apiInfo = QUOTE_API.filter(Q => Q.endpoints)[index]
    if (!apiInfo) return;

    try {
        let url = apiInfo.baseUrl + apiInfo.endpoints?.tags + `=${tag}`
        const response = await fetch(url)
        if (!response.ok) {
            let errorMessage = response.statusText
            try {
                const errorBody = await response.json()
                errorMessage = errorBody.message || errorMessage
            } catch { }
            throw new Error(JSON.stringify({ code: response.status, message: errorMessage }));

        }

        let data: DataScheme | null;
        switch (apiInfo.apiName) {
            case 'QuoteSlate':
                data = await response.json().then(D => {
                    return {
                        content: D.quote,
                        tags: D.tags,
                        author: D.author
                    }
                });
                break;
            case 'quotable':
                data = await response.json().then(data => data.results[suffleData(data.results.length)]).then(D => {
                    return {
                        content: D.content,
                        tags: D.tags,
                        author: D.author
                    }
                })
                break;
            default:
                data = null
                break;
        }
        return {
            data, isError: false, error: ''
        }

    } catch (e) {
        const error = e instanceof Error ? e.message : 'An error occured'
        return {
            data: null, isError: true,
            error
        }
    }
}


export async function fetchQuoteByAuthorName(authorName: string, attempt: number) {
    const index = prepareIndex(attempt, getHowManyApi().apiWithEndpoint)
    const apiInfo = QUOTE_API.filter(Q => Q.endpoints)[index]
    if (!apiInfo) return;

    try {
        let validAuthorName: string = ''
        switch (apiInfo.apiName) {
            case 'QuoteSlate':
                validAuthorName = authorName.toLowerCase()
                break;
            case 'quotable':
                validAuthorName = authorName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
                break;
        }
        let url = apiInfo.baseUrl + apiInfo.endpoints?.author + `=${validAuthorName}`
        const response = await fetch(url)
        if (!response.ok) {
            let errorMessage = response.statusText
            try {
                const errorBody = await response.json()
                errorMessage = errorBody.message || errorMessage
            } catch { }
            throw new Error(JSON.stringify({ code: response.status, message: errorMessage }))
        }

        let data: DataScheme | null;
        switch (apiInfo.apiName) {
            case 'QuoteSlate':
                data = await response.json().then(D => {
                    return {
                        content: D.quote,
                        tags: D.tags,
                        author: D.author
                    }
                });
                break;
            case 'quotable':
                data = await response.json().then(data => data.results[suffleData(data.results.length)]).then(D => {
                    return {
                        content: D.content,
                        tags: D.tags,
                        author: D.author
                    }
                })
                break;
            default:
                data = null
                break;
        }

        return {
            data, isError: false, error: ''
        }
    } catch (e) {
        const error = e instanceof Error ? e.message : 'An error occured'
        return {
            data: null, isError: true,
            error
        }
    }
}



export async function fetchTags(attempt: number) {
    const index = prepareIndex(attempt, getHowManyApi().apiWithEndpoint)
    const apiInfo = QUOTE_API.filter(Q => Q.endpoints)[index]
    if (!apiInfo) return;

    try {
        let url = apiInfo.baseUrl + apiInfo.endpoints?.allTags
        const response = await fetch(url)
        if (!response.ok) throw new Error(JSON.stringify({ message: response.statusText, code: response.status }))
        let data;
        switch (apiInfo.apiName) {
            case 'QuoteSlate':
                data = await response.json()
                break;
            case 'quotable':
                data = await response.json().then((D: { name: string }[]) => {
                    return D.map(tag => tag.name)
                })
                break;
            default:
                data = []
                break;
        }
        return { data, error: '', isError: false }
    }
    catch (e) {
        const error = e instanceof Error ? e.message : 'An error occured'
        return { data: [], error, isError: true }
    }
}

export async function fetchAuthors(attempt: number) {
    const index = prepareIndex(attempt, getHowManyApi().apiWithEndpoint)
    const apiInfo = QUOTE_API.filter(Q => Q.endpoints)[index]
    if (!apiInfo) return;
    try {
        let url = apiInfo.baseUrl + apiInfo.endpoints?.allAuthors

        const response = await fetch(url)
        if (!response.ok) throw new Error(JSON.stringify({ message: response.statusText, code: response.status }))
        let data;
        switch (apiInfo.apiName) {
            case 'QuoteSlate':
                data = await response.json().then((D: Record<string, string>) => Object.keys(D))
                break;
            case 'quotable':
                data = await response.json().then(D => D.results).then(R => {
                    return R.map((A: { name: string }) => A.name)
                })

                break;
            default:
                data = []
                break;
        }
        return { data, error: '', isError: false }
    }
    catch (e) {
        const error = e instanceof Error ? e.message : 'An error occured'
        return { data: [], error, isError: true }
    }
}
