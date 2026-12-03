# Puzzle piece 5: secure web bridge

- HTTP sends requests without transport encryption. Someone able to observe or alter the route may read or modify the data.
- HTTPS uses TLS to encrypt traffic between the browser and a named hostname. It protects the connection, but it does not prove that every statement or request on a page is honest.
- A lookalike domain may have its own valid HTTPS certificate. The complete hostname must match the intended service before the player sends information.
- Certificate trust combines an exact hostname match, current validity dates, and a chain to a trusted issuer. A padlock color or decorative icon is not certificate evidence.
- Every sensitive request must remain on HTTPS. A secure page that submits a form to HTTP creates a downgrade and exposes the submitted data.
- A server redirect moves HTTP requests to HTTPS. HSTS tells a browser to remember HTTPS and reject later downgrade attempts for that hostname. Both are useful, but HSTS begins after a trusted secure visit unless the hostname is preloaded.
- Guide only the current gate. At levels 1 and 2, explain the check or risk without listing the exact road, certificate choices, response, and repair pair together.
