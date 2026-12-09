# user-service (Port 3001)

Service pengelola user: registrasi, detail/list user, update & hapus (khusus admin), serta login simulasi.

## Struktur direktori

```text
user-service/
|-- package.json
|-- tsconfig.json
|-- tsconfig.build.json
|-- nest-cli.json
|-- .gitignore
|-- README.md
`-- src/
    |-- main.ts                                  # bootstrap, ValidationPipe + interceptor global
    |-- app.module.ts
    |-- common/
    |   |-- decorators/
    |   |   |-- roles.decorator.ts               # @Roles(...) -> SetMetadata('roles')
    |   |   `-- public.decorator.ts              # @Public() -> dilewati RolesGuard
    |   |-- guards/
    |   |   `-- roles.guard.ts                   # baca header x-user-role, 403 bila tidak sesuai
    |   `-- interceptors/
    |       |-- transform.interceptor.ts         # { statusCode, message: 'Success', data, timestamp }
    |       `-- logging.interceptor.ts           # METHOD URL STATUS - DURATIONms
    `-- users/
        |-- users.module.ts
        |-- users.controller.ts
        |-- users.service.ts
        |-- entities/
        |   `-- user.entity.ts
        `-- dto/
            |-- create-user.dto.ts
            |-- update-user.dto.ts
            |-- login.dto.ts
            `-- user-response.dto.ts
```

## Endpoint

| Method | Path | Status sukses | Proteksi | Keterangan |
|---|---|---|---|---|
| GET | `/users` | 200 | - | Daftar semua user (tanpa password) |
| GET | `/users/:id` | 200 | - | Detail user, `ParseIntPipe`; 404 bila tidak ada, 400 bila `:id` bukan angka |
| POST | `/users` | 201 | - | Registrasi; 409 bila email sudah terdaftar |
| POST | `/users/login` | 200 | - | Simulasi login, mengembalikan token + `UserResponseDto`; 401 bila salah |
| PUT | `/users/:id` | 200 | `RolesGuard` (`admin`) | Update parsial (`PartialType`) |
| DELETE | `/users/:id` | 204 | `RolesGuard` (`admin`) | Hapus user, body kosong |
```

## Alur request

```text
Request
  -> ValidationPipe (transform, whitelist, forbidNonWhitelisted, forbidUnknownValues)
  -> LoggingInterceptor (catat waktu mulai)
  -> RolesGuard (bila endpoint memakai @Roles)
  -> Controller -> Service (data in-memory)
  -> TransformInterceptor (bungkus response)
  -> LoggingInterceptor (log: METHOD URL STATUS - DURATIONms)
```

## Data seed

| id | email | password | role |
|---|---|---|---|
| 1 | admin@shop.test | admin12345 | admin |
| 2 | budi@shop.test | budi12345 | user |
| 3 | siti@shop.test | siti12345 | user |

## Menjalankan

```bash
npm install
npm run start:dev    # atau: npx ts-node -r tsconfig-paths/register src/main.ts
```
