FROM golang:1.22-alpine AS build
WORKDIR /src
COPY server/go.mod ./
COPY server/cmd ./cmd
COPY server/internal ./internal
RUN CGO_ENABLED=0 go build -o /out/server ./cmd/server

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/server /server
EXPOSE 8080
ENTRYPOINT ["/server"]
