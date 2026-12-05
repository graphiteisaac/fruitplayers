const upstream = "http://103.212.224.98.sslip.io:4000";

export default {
	async fetch(request: Request): Promise<Response> {
		const url = new URL(request.url);
		if (url.pathname === "/api/servers") {
			const upstreamUrl = new URL(url.pathname + url.search, upstream);

			const headers = new Headers(request.headers);
			headers.set("Host", upstreamUrl.host);

			const upstreamResponse = await fetch(upstreamUrl, {
				method: request.method,
				headers,
				body: request.body,
			});

			const response = new Response(
				upstreamResponse.body,
				upstreamResponse,
			);

			if (request.method === "GET" && response.status === 200) {
				response.headers.delete("Set-Cookie");
				response.headers.set(
					"Cache-Control",
					"public, max-age=300, s-maxage=60",
				);
			}

			return response;
		}

		return new Response(JSON.stringify({ error: "not found" }), {
			headers: { "Content-Type": "application/json" },
			status: 404,
		});
	},
} satisfies ExportedHandler<Env>;
