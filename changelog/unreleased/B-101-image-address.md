### Security

- A surface's image address can no longer lead to another site through a backslash (`/\host/a.png`) or a control character: both are refused, also with a consumer's own `imageUrlPattern`, and an address without a scheme must stay on the page's own origin (B-101).
