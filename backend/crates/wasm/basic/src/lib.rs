mod utils;

use wasm_bindgen::prelude::*;

#[wasm_bindgen]
extern "C" {
    // fn alert(s: &str);

    // Declares a function named 'log' that corresponds to 'console.log'
    #[wasm_bindgen(js_namespace = console, js_name = log)]
    fn log_str(s: &str);

    // Declares a function named 'error' that corresponds to 'console.error'
    #[wasm_bindgen(js_namespace = console, js_name = error)]
    fn error_str(s: &str);

    // Declares a function named 'warn' that corresponds to 'console.warn'
    #[wasm_bindgen(js_namespace = console, js_name = warn)]
    fn warn_str(s: &str);
}

#[wasm_bindgen]
pub fn greet() {
    // alert("Hello, basic!");

    log_str("Hello, console.log!");

    error_str("Hello, console.error");

    warn_str("Hello, console.warn");
}

fn fibonacci(n: i32) -> i32 {
    if n <= 1 {
        return n;
    }

    fibonacci(n - 2) + fibonacci(n - 1)
}

#[wasm_bindgen]
pub fn sucky_sucky_fibonacci(n: i32) -> i32 {
    fibonacci(n)
}
