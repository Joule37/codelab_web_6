<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // role ditetapkan secara eksplisit di seeder, bukan melalui mass assignment/register.
        $admin = User::firstOrNew([
            'email' => env('ADMIN_EMAIL', 'admin@example.com'),
        ]);

        $admin->name = env('ADMIN_NAME', 'Administrator');
        $admin->password = env('ADMIN_PASSWORD', 'password');
        $admin->role = 'admin';
        $admin->save();
    }
}
