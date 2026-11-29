<?php

test('the landing page is publicly accessible', function () {
    $this->get(route('home'))->assertOk();
});
