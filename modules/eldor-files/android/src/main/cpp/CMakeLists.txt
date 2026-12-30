cmake_minimum_required(VERSION 3.22.1)
project(eldor_unrar LANGUAGES CXX)

set(UNRAR_DIR "${CMAKE_CURRENT_SOURCE_DIR}/unrar")

# Exact translation units from RARLAB's official UnRAR 7.3.3 lib target (makefile).
set(UNRAR_SOURCES
  ${UNRAR_DIR}/rar.cpp
  ${UNRAR_DIR}/strlist.cpp
  ${UNRAR_DIR}/strfn.cpp
  ${UNRAR_DIR}/pathfn.cpp
  ${UNRAR_DIR}/smallfn.cpp
  ${UNRAR_DIR}/global.cpp
  ${UNRAR_DIR}/file.cpp
  ${UNRAR_DIR}/filefn.cpp
  ${UNRAR_DIR}/filcreat.cpp
  ${UNRAR_DIR}/archive.cpp
  ${UNRAR_DIR}/arcread.cpp
  ${UNRAR_DIR}/unicode.cpp
  ${UNRAR_DIR}/system.cpp
  ${UNRAR_DIR}/crypt.cpp
  ${UNRAR_DIR}/crc.cpp
  ${UNRAR_DIR}/rawread.cpp
  ${UNRAR_DIR}/encname.cpp
  ${UNRAR_DIR}/resource.cpp
  ${UNRAR_DIR}/match.cpp
  ${UNRAR_DIR}/timefn.cpp
  ${UNRAR_DIR}/rdwrfn.cpp
  ${UNRAR_DIR}/consio.cpp
  ${UNRAR_DIR}/options.cpp
  ${UNRAR_DIR}/errhnd.cpp
  ${UNRAR_DIR}/rarvm.cpp
  ${UNRAR_DIR}/secpassword.cpp
  ${UNRAR_DIR}/rijndael.cpp
  ${UNRAR_DIR}/getbits.cpp
  ${UNRAR_DIR}/sha1.cpp
  ${UNRAR_DIR}/sha256.cpp
  ${UNRAR_DIR}/blake2s.cpp
  ${UNRAR_DIR}/hash.cpp
  ${UNRAR_DIR}/extinfo.cpp
  ${UNRAR_DIR}/extract.cpp
  ${UNRAR_DIR}/volume.cpp
  ${UNRAR_DIR}/list.cpp
  ${UNRAR_DIR}/find.cpp
  ${UNRAR_DIR}/unpack.cpp
  ${UNRAR_DIR}/headers.cpp
  ${UNRAR_DIR}/threadpool.cpp
  ${UNRAR_DIR}/rs16.cpp
  ${UNRAR_DIR}/cmddata.cpp
  ${UNRAR_DIR}/ui.cpp
  ${UNRAR_DIR}/largepage.cpp
  ${UNRAR_DIR}/filestr.cpp
  ${UNRAR_DIR}/scantree.cpp
  ${UNRAR_DIR}/dll.cpp
  ${UNRAR_DIR}/qopen.cpp
)

add_library(eldor_unrar SHARED
  eldor_unrar.cpp
  ${UNRAR_SOURCES}
)

target_include_directories(eldor_unrar PRIVATE ${UNRAR_DIR})

target_compile_definitions(eldor_unrar PRIVATE
  RARDLL
  SILENT
  UNIX_TIME_NS
  _FILE_OFFSET_BITS=64
  _LARGEFILE_SOURCE
  RAR_SMP
)

target_compile_options(eldor_unrar PRIVATE
  -O2
  -fexceptions
  -Wno-logical-op-parentheses
  -Wno-switch
  -Wno-dangling-else
  -Wno-unused-variable
  -Wno-unused-function
  -Wno-deprecated-declarations
  -Wno-parentheses
)

target_link_options(eldor_unrar PRIVATE
  "-Wl,-z,max-page-size=16384"
)

find_library(log-lib log)
target_link_libraries(eldor_unrar ${log-lib})
