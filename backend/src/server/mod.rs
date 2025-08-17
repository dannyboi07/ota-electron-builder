use axum::{Router, response::Json, routing::{get, post}, extract::Json as ExtractJson};
use serde::Deserialize;
use serde_json::{Value, json};
use tower_http::cors::{Any, CorsLayer};

#[derive(Deserialize)]
struct FibonacciRequest {
    number: i32,
}

pub struct Server {
    port: u64,
}

impl Server {
    pub fn new(port: u64) -> Self {
        Server { port }
    }

    pub async fn start(self) {
        let cors = CorsLayer::new()
            .allow_origin(Any)
            .allow_headers(Any)
            .allow_methods(Any);
        let app = Router::new()
            .route("/", get(root))
            .route("/fibonacci", post(get_fibonacci))
            .layer(cors);

        let listener = tokio::net::TcpListener::bind(format!("0.0.0.0:{}", self.port))
            .await
            .unwrap();

        axum::serve(listener, app).await.unwrap();
    }
}

async fn root() -> Json<Value> {
    Json(json!({ "status": "success", "data": "Hello World! Even newer response for v2.4.0" }))
}

async fn get_fibonacci(ExtractJson(payload): ExtractJson<FibonacciRequest>) -> Json<Value> {
    Json(json!({ "status": "success", "data": fibonacci(payload.number) }))
}

fn fibonacci(n: i32) -> i32 {
    if n <= 1 {
        return n;
    }

    fibonacci(n - 2) + fibonacci(n - 1)
}
