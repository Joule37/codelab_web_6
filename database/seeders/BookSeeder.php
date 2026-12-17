<?php

namespace Database\Seeders;

use App\Models\Book;
use Illuminate\Database\Seeder;

class BookSeeder extends Seeder
{
    public function run(): void
    {
        Book::create([
            'title' => 'Laskar Pelangi',
            'author' => 'Andrea Hirata',
            'is_available' => true,
            'member_id' => null,
        ]);

        Book::create([
            'title' => 'Bumi',
            'author' => 'Tere Liye',
            'is_available' => true,
            'member_id' => null,
        ]);

        Book::create([
            'title' => 'Laut Bercerita',
            'author' => 'Leila S. Chudori',
            'is_available' => true,
            'member_id' => null,
        ]);

        Book::create([
            'title' => 'Negeri 5 Menara',
            'author' => 'Ahmad Fuadi',
            'is_available' => true,
            'member_id' => null,
        ]);

        Book::create([
            'title' => 'Perahu Kertas',
            'author' => 'Dee Lestari',
            'is_available' => true,
            'member_id' => null,
        ]);
    }
}
