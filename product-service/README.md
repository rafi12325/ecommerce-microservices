# product-service (Port 3002)

Service pengelola produk: list dengan filter, detail, tambah/ubah/hapus (khusus admin).
Saat membuat/mengubah produk dengan `createdBy`, service ini memanggil `GET http://localhost:3001/users/:id`
ke **user-service** untuk memastikan user pembuat benar-benar ada.

## Struktur direktori

```text
product-service/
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
    |   |-- constants/
    |   |   `-- roles.constant.ts                # USER_ROLES = ['admin','user']
    |   |-- decorators/
    |   |   |-- roles.decorator.ts
    |   |   `-- public.decorator.ts
    |   |-- guards/
    |   |   `-- roles.guard.ts
    |   |-- interceptors/
    |   |   |-- transform.interceptor.ts
    |   |   `-- logging.interceptor.ts
    |   |-- exceptions/
    |   |   `-- product-not-found.exception.ts   # ProductNotFoundException extends NotFoundException
    |   `-- clients/
    |       `-- user-service.client.ts           # HTTP GET ke user-service (HttpService/axios)
    `-- products/
        |-- products.module.ts                   # HttpModule.register({ timeout: 5000 })
        |-- products.controller.ts
        |-- products.service.ts
        |-- entities/
        |   `-- product.entity.ts
        `-- dto/
            |-- create-product.dto.ts
            |-- update-product.dto.ts
            |-- filter-product.dto.ts
            `-- product-response.dto.ts
```

## Endpoint

| Method | Path | Status sukses | Proteksi | Keterangan |
|---|---|---|---|---|
| GET | `/products?category=..&minPrice=..` | 200 | - | Filter opsional; `minPrice` dikonversi `@Type(() => Number)` |
| GET | `/products/:id` | 200 | - | 404 `ProductNotFoundException` bila tidak ada |
| POST | `/products` | 201 | `RolesGuard` (`admin`) | 409 slug duplikat; 400 bila `createdBy` tidak ada di user-service |
| PUT | `/products/:id` | 200 | `RolesGuard` (`admin`) | Update parsial; validasi slug & `createdBy` juga berlaku |
| DELETE | `/products/:id` | 204 | `RolesGuard` (`admin`) | Body kosong |

## Komunikasi antar-service

```text
POST /products { createdBy: 2 }
  -> UserServiceClient.ensureUserExists(2)
  -> GET http://localhost:3001/users/2
       200 -> simpan produk (201)
       404 -> BadRequestException (400 'User dengan id 2 tidak ditemukan di user-service')
       koneksi gagal -> BadGatewayException (502)
```

## Menjalankan

```bash
npm install
npm run start:dev    # atau: npx ts-node -r tsconfig-paths/register src/main.ts
```

Pastikan `user-service` sudah berjalan di port 3001 (atau set `USER_SERVICE_URL`).
